import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import {
  normalizeOrnamentType,
  type PublicOrnament,
  type WishSubmissionInput,
} from '../types/ornament';
import { findNextAvailableSlot, TOTAL_ORNAMENT_SLOTS } from '../utils/treeSlots';

/**
 * Normalizes VITE_SUPABASE_URL so accidental `/rest/v1/` suffixes or trailing
 * spaces in `.env` never break REST, Storage, or Realtime WebSocket URLs.
 */
function normalizeSupabaseUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  return rawUrl
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

const rawSupabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawSupabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const SUPABASE_URL = normalizeSupabaseUrl(rawSupabaseUrl);
export const SUPABASE_ANON_KEY = (rawSupabaseAnonKey ?? '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

/**
 * Explicitly extracts ONLY public visual ornament fields.
 * Guarantees private fields (`wish_text`, `photo_url`) are never propagated into app state.
 */
export function sanitizePublicOrnament(row: Record<string, unknown>): PublicOrnament | null {
  const slotRaw = Number(row.slot_index);
  if (!Number.isInteger(slotRaw) || slotRaw < 1 || slotRaw > TOTAL_ORNAMENT_SLOTS) {
    return null;
  }

  return {
    id: String(row.id ?? `slot-${slotRaw}`),
    ornament_type: normalizeOrnamentType(row.ornament_type),
    ornament_color: typeof row.ornament_color === 'string' ? row.ornament_color : 'crimson_red',
    slot_index: slotRaw,
    created_at:
      typeof row.created_at === 'string' && row.created_at
        ? row.created_at
        : new Date().toISOString(),
  };
}

/**
 * Fetches existing ornaments EXCLUSIVELY from the `public_ornaments` Supabase view.
 * Never queries `wish_text` or `photo_url`.
 */
export async function fetchPublicOrnaments(): Promise<PublicOrnament[]> {
  if (!supabase) {
    throw new Error(
      'Supabase environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) are not configured.'
    );
  }

  const { data, error } = await supabase
    .from('public_ornaments')
    .select('id, ornament_type, ornament_color, slot_index, created_at')
    .order('slot_index', { ascending: true })
    .limit(TOTAL_ORNAMENT_SLOTS);

  if (error) {
    throw new Error(`Unable to load ornaments from the tree: ${error.message}`);
  }

  const sanitized: PublicOrnament[] = [];
  for (const row of data ?? []) {
    const ornament = sanitizePublicOrnament(row as Record<string, unknown>);
    if (ornament) sanitized.push(ornament);
  }
  return sanitized;
}

/**
 * Uploads an optional private photo attachment into the `wish-photos` Supabase Storage bucket.
 * Returns the private storage path (never exposed publicly on the tree).
 */
async function uploadPrivateWishPhoto(file: File): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const maxBytes = 8 * 1024 * 1024; // 8 MB safety limit
  if (file.size > maxBytes) {
    throw new Error('Please choose a photo smaller than 8 MB.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const objectPath = `private/${uniqueId}.${ext}`;

  const { error } = await supabase.storage.from('wish-photos').upload(objectPath, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || 'image/jpeg',
  });

  if (error) {
    throw new Error(`Could not attach your photo (${error.message}). Try again or submit without a photo.`);
  }

  return objectPath;
}

export class TreeFullError extends Error {
  constructor() {
    super('All 1,000 branches on the Christmas Wish Tree are filled with wishes!');
    this.name = 'TreeFullError';
  }
}

/**
 * Saves a private wish + ornament to Supabase and returns ONLY the public ornament
 * metadata so the UI can animate it onto the tree immediately.
 * Automatically retries up to 5 times if another user claimed the same `slot_index` concurrently.
 */
export async function submitWishAndHangOrnament(
  input: WishSubmissionInput,
  currentOccupiedSlots: Set<number>
): Promise<PublicOrnament> {
  if (!supabase) {
    throw new Error('Supabase is not configured. Please check your .env file.');
  }

  const occupied = new Set(currentOccupiedSlots);
  if (occupied.size >= TOTAL_ORNAMENT_SLOTS) {
    throw new TreeFullError();
  }

  let uploadedPhotoPath: string | null = null;
  if (input.photoFile) {
    uploadedPhotoPath = await uploadPrivateWishPhoto(input.photoFile);
  }

  const maxAttempts = 6;
  let lastErrorMessage = 'Failed to hang your ornament. Please try again.';

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const slotIndex = findNextAvailableSlot(occupied);
    if (slotIndex === null) {
      throw new TreeFullError();
    }

    const payload: Record<string, unknown> = {
      wish_text: input.wishText.trim(),
      font_style: input.fontStyle,
      photo_url: uploadedPhotoPath,
      ornament_type: input.ornamentType,
      ornament_color: input.ornamentColor,
      slot_index: slotIndex,
    };

    // Never chain `.select()` after `.insert(...)` because public SELECT on `wishes`
    // is intentionally blocked by RLS for privacy. Check only `error` and update local state.
    let { error } = await supabase.from('wishes').insert(payload);

    // Compatibility fallback if the remote `wishes` schema doesn't define a `font_style` column
    if (error && (error.code === 'PGRST204' || /font_style/i.test(error.message))) {
      const { font_style: _omitted, ...fallbackPayload } = payload;
      void _omitted;
      const retryRes = await supabase.from('wishes').insert(fallbackPayload);
      error = retryRes.error;
    }

    if (!error) {
      return {
        id: `local-slot-${slotIndex}-${Date.now()}`,
        ornament_type: input.ornamentType,
        ornament_color: input.ornamentColor,
        slot_index: slotIndex,
        created_at: new Date().toISOString(),
      };
    }

    // Unique constraint violation on slot_index (PostgreSQL code 23505) -> refresh & retry next slot
    if (error.code === '23505' || /duplicate|unique/i.test(error.message)) {
      occupied.add(slotIndex);
      try {
        const latest = await fetchPublicOrnaments();
        for (const item of latest) {
          occupied.add(item.slot_index);
        }
      } catch {
        // Continue with locally marked occupied slot
      }
      lastErrorMessage = 'That branch was just taken by another wish — retrying next branch.';
      continue;
    }

    lastErrorMessage = error.message || lastErrorMessage;
    break;
  }

  throw new Error(lastErrorMessage);
}

export type RealtimeConnectionState = 'connecting' | 'live' | 'offline';

/**
 * Subscribes to real-time INSERT events on the `wishes` table.
 * Immediately strips everything except public visual ornament fields.
 */
export function subscribeToOrnamentInserts(
  onInsert: (ornament: PublicOrnament) => void,
  onStatus?: (status: RealtimeConnectionState) => void
): () => void {
  if (!supabase) {
    onStatus?.('offline');
    return () => {};
  }

  onStatus?.('connecting');

  const channel: RealtimeChannel = supabase
    .channel('christmas-wish-tree-live')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'wishes',
      },
      (payload) => {
        const record = payload.new as Record<string, unknown> | null;
        if (!record) return;

        // Strictly discard wish_text, photo_url, and any non-public fields immediately
        const publicOrnament = sanitizePublicOrnament({
          id: record.id,
          ornament_type: record.ornament_type,
          ornament_color: record.ornament_color,
          slot_index: record.slot_index,
          created_at: record.created_at,
        });

        if (publicOrnament) {
          onInsert(publicOrnament);
        }
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        onStatus?.('live');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
        onStatus?.('offline');
      }
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
