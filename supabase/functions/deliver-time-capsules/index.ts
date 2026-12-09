// Supabase Edge Function: deliver-time-capsules
// Scheduled daily via Supabase Cron (`pg_cron` + `pg_net` or Scheduled Edge Functions)
// Delivers unlocked Christmas Wish Tree Digital Time Capsules via Resend API.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.46.1';

interface DueWishRow {
  id: string;
  wish_text: string;
  font_style?: string | null;
  photo_url: string | null;
  ornament_type: string;
  ornament_color: string;
  slot_index: number;
  owner_email: string;
  unlock_at: string;
  created_at: string;
}

const ORNAMENT_LABELS: Record<string, string> = {
  bauble: 'Classic Round Bauble',
  snow_globe: 'Glass Snow Globe',
  candy_cane: 'Striped Candy Cane',
  stocking: 'Christmas Stocking',
  bell: 'Golden Bell',
  star: 'Festive Star',
  gingerbread: 'Gingerbread Charm',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatReadableDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function buildTimeCapsuleEmailHtml(params: {
  wish: DueWishRow;
  signedPhotoUrl: string | null;
  appUrl: string;
}): string {
  const { wish, signedPhotoUrl, appUrl } = params;
  const escapedWish = escapeHtml(wish.wish_text).replace(/\r?\n/g, '<br />');
  const createdLabel = formatReadableDate(wish.created_at);
  const ornamentLabel = ORNAMENT_LABELS[wish.ornament_type] ?? 'Christmas Ornament';

  const photoSection = signedPhotoUrl
    ? `
      <div style="margin: 28px auto 8px; max-width: 320px; background: #fdfaf2; padding: 12px 12px 26px; border: 1px solid #d6be93; border-radius: 4px; box-shadow: 0 8px 20px rgba(61, 35, 16, 0.16); text-align: center;">
        <img
          src="${escapeHtml(signedPhotoUrl)}"
          alt="Your sealed wish memory"
          style="width: 100%; max-height: 260px; object-fit: cover; border-radius: 2px; display: block;"
        />
        <p style="margin: 12px 0 0; font-family: Georgia, serif; font-style: italic; font-size: 12px; color: #78522b;">
          Sealed Memory Attached &bull; Link valid for 7 days
        </p>
      </div>
    `
    : '';

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Your Christmas Wish Tree Time Capsule Has Unlocked</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #051b15; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1c1917;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #051b15; padding: 36px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #FAFAFA; border-radius: 24px; overflow: hidden; border: 1px solid rgba(185, 28, 28, 0.25); box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);">
            <!-- Festive Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #064E3B 0%, #022C22 100%); padding: 34px 32px 28px; text-align: center; border-bottom: 4px solid #B91C1C;">
                <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.24em; text-transform: uppercase; color: #FDE047; font-weight: 700;">
                  &#10022; Christmas Wish Tree &bull; Digital Time Capsule &#10022;
                </p>
                <h1 style="margin: 0; font-family: Georgia, 'Times New Roman', serif; font-size: 28px; line-height: 1.25; color: #FAFAFA; font-weight: 700;">
                  A Secret Wish From Your Past Self
                </h1>
                <p style="margin: 10px 0 0; font-size: 13px; color: #d1fae5;">
                  Hung on ${escapeHtml(createdLabel)} &bull; ${escapeHtml(ornamentLabel)} (Branch #${wish.slot_index})
                </p>
              </td>
            </tr>

            <!-- Vintage Parchment Letter Body -->
            <tr>
              <td style="padding: 32px 28px 24px;">
                <div style="background-color: #f4e4c1; background-image: radial-gradient(circle at top left, #fbf2da, #ebd29d); border: 1px solid #caa467; border-radius: 14px; padding: 28px 26px; box-shadow: inset 0 0 36px rgba(120, 66, 20, 0.18);">
                  <p style="margin: 0 0 16px; text-align: center; font-family: Georgia, serif; font-size: 11px; letter-spacing: 0.22em; text-transform: uppercase; color: #7c5124;">
                    &#10022; Unsealed Parchment &#10022;
                  </p>
                  <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 19px; line-height: 1.75; color: #3d2310; text-align: left;">
                    ${escapedWish}
                  </div>
                  ${photoSection}
                </div>
              </td>
            </tr>

            <!-- Return to 3D Tree CTA -->
            <tr>
              <td style="padding: 8px 28px 34px; text-align: center;">
                <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #57534e;">
                  Your ornament still glows on the 3D Christmas Wish Tree. Sign in with your Magic Link anytime to find it illuminated in gold.
                </p>
                <a
                  href="${escapeHtml(appUrl)}"
                  style="display: inline-block; padding: 14px 30px; border-radius: 9999px; background-color: #B91C1C; color: #FAFAFA; text-decoration: none; font-size: 14px; font-weight: 700; letter-spacing: 0.02em;"
                >
                  Revisit Your Ornament on the Tree
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="padding: 18px 28px; background-color: #f5f5f4; border-top: 1px solid #e7e5e4; text-align: center; font-size: 11px; color: #78716c;">
                Delivered privately to ${escapeHtml(wish.owner_email)} &bull; Your wish was never shared publicly on the tree.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const resendFromEmail =
      Deno.env.get('RESEND_FROM_EMAIL') ?? 'Christmas Wish Tree <wishes@christmaswishtree.app>';
    const appUrl = Deno.env.get('PUBLIC_APP_URL') ?? 'https://christmaswishtree.app';
    const cronSecret = Deno.env.get('CRON_SECRET');

    // Optional bearer token protection for scheduled cron invocation
    if (cronSecret) {
      const authHeader = req.headers.get('Authorization') ?? '';
      const validCron = authHeader === `Bearer ${cronSecret}`;
      const validService = Boolean(serviceRoleKey && authHeader === `Bearer ${serviceRoleKey}`);
      if (!validCron && !validService) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      }
    }

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({ error: 'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY secret.' }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        }
      );
    }

    if (!resendApiKey) {
      return new Response(JSON.stringify({ error: 'Missing RESEND_API_KEY secret.' }), {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const nowIso = new Date().toISOString();

    // 1. Fetch all due, unnotified time capsule wishes
    const { data: dueWishes, error: queryError } = await adminClient
      .from('wishes')
      .select(
        'id, wish_text, font_style, photo_url, ornament_type, ornament_color, slot_index, owner_email, unlock_at, created_at'
      )
      .not('owner_email', 'is', null)
      .lte('unlock_at', nowIso)
      .eq('is_notified', false)
      .order('unlock_at', { ascending: true })
      .limit(50);

    if (queryError) {
      throw new Error(`Failed querying due wishes: ${queryError.message}`);
    }

    const wishes = (dueWishes ?? []) as DueWishRow[];
    let delivered = 0;
    const errors: Array<{ id: string; reason: string }> = [];

    for (const wish of wishes) {
      try {
        // 2. Generate a temporary signed URL (7 days) if an optional private photo was attached
        let signedPhotoUrl: string | null = null;
        if (wish.photo_url) {
          if (/^https?:\/\//i.test(wish.photo_url)) {
            signedPhotoUrl = wish.photo_url;
          } else {
            const { data: signedData, error: signedErr } = await adminClient.storage
              .from('wish-photos')
              .createSignedUrl(wish.photo_url, 60 * 60 * 24 * 7);

            if (!signedErr && signedData?.signedUrl) {
              signedPhotoUrl = signedData.signedUrl;
            }
          }
        }

        // 3. Send formatted HTML email via Resend API
        const html = buildTimeCapsuleEmailHtml({ wish, signedPhotoUrl, appUrl });
        const resendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: resendFromEmail,
            to: [wish.owner_email],
            subject: '✨ Your Christmas Wish Tree Time Capsule Has Unlocked',
            html,
          }),
        });

        if (!resendRes.ok) {
          const errBody = await resendRes.text();
          throw new Error(`Resend API ${resendRes.status}: ${errBody}`);
        }

        // 4. Mark is_notified = true ONLY after confirmed delivery
        const { error: markError } = await adminClient
          .from('wishes')
          .update({ is_notified: true })
          .eq('id', wish.id);

        if (markError) {
          throw new Error(`Email sent, but failed marking is_notified: ${markError.message}`);
        }

        delivered += 1;
      } catch (itemErr) {
        errors.push({
          id: wish.id,
          reason: itemErr instanceof Error ? itemErr.message : String(itemErr),
        });
      }
    }

    return new Response(
      JSON.stringify({
        checkedAt: nowIso,
        processed: wishes.length,
        delivered,
        failed: errors.length,
        errors,
      }),
      {
        status: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Unexpected delivery error',
      }),
      {
        status: 500,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      }
    );
  }
});
