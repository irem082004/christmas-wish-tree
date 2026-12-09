import { motion } from 'framer-motion';

/**
 * Cheerful Storybook Holiday Elf holding a glowing warm lantern and a golden quill,
 * accented with gentle floating golden sparkles.
 */
export function HolidayElfCompanion({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      initial={{ opacity: 0, x: -12, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <svg
        viewBox="0 0 150 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_12px_18px_rgba(32,18,6,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="elfLanternGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#FDE047" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="elfHatGreen" x1="20" y1="15" x2="115" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0D7A5C" />
            <stop offset="60%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#033124" />
          </linearGradient>
          <linearGradient id="elfTunic" x1="35" y1="125" x2="115" y2="205" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A664C" />
            <stop offset="100%" stopColor="#053E2F" />
          </linearGradient>
          <linearGradient id="elfGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9A721A" />
          </linearGradient>
          <linearGradient id="elfCrimson" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#8F1515" />
          </linearGradient>
          <radialGradient id="elfSkin" cx="42%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#FDE6CE" />
            <stop offset="100%" stopColor="#F2C6A0" />
          </radialGradient>
        </defs>

        {/* Floating golden sparkle particles */}
        <motion.g
          animate={{ opacity: [0.45, 1, 0.45], y: [0, -4, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M24 62L26 56L28 62L34 64L28 66L26 72L24 66L18 64L24 62Z" fill="#FDE047" />
          <path d="M128 38L129.5 34L131 38L135 39.5L131 41L129.5 45L128 41L124 39.5L128 38Z" fill="#FEF08A" />
          <circle cx="118" cy="106" r="2.2" fill="#FDE047" />
          <circle cx="16" cy="112" r="2.5" fill="#FEF08A" />
        </motion.g>

        {/* Soft lantern ambient glow */}
        <motion.circle
          cx="31"
          cy="146"
          r="34"
          fill="url(#elfLanternGlow)"
          animate={{ opacity: [0.75, 1, 0.75], scale: [0.95, 1.07, 0.95] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Elf Tunic & Boots */}
        <path
          d="M52 132C52 124 98 124 98 132L108 188C108 193 42 193 42 188L52 132Z"
          fill="url(#elfTunic)"
          stroke="#03281E"
          strokeWidth="1.5"
        />
        {/* Decorative jagged crimson holiday collar */}
        <path
          d="M52 128L60 144L68 132L75 147L82 132L90 144L98 128C90 124 60 124 52 128Z"
          fill="url(#elfCrimson)"
          stroke="#7F1D1D"
          strokeWidth="1.2"
        />
        {/* Tiny gold collar bells */}
        <circle cx="60" cy="144" r="2.8" fill="url(#elfGold)" />
        <circle cx="75" cy="147" r="3" fill="url(#elfGold)" />
        <circle cx="90" cy="144" r="2.8" fill="url(#elfGold)" />

        {/* Leather belt & golden buckle */}
        <rect x="46" y="162" width="58" height="10" rx="4" fill="#4A2712" />
        <rect x="66" y="160" width="18" height="14" rx="3" fill="url(#elfGold)" stroke="#785211" strokeWidth="1.2" />
        <rect x="70.5" y="163.5" width="9" height="7" rx="1.5" fill="#4A2712" />

        {/* Little legs & curled elf boots */}
        <rect x="57" y="189" width="11" height="16" rx="4" fill="#B91C1C" />
        <rect x="82" y="189" width="11" height="16" rx="4" fill="#B91C1C" />
        <path d="M47 204C47 200 54 198 69 201V210H52C48 210 46 207 47 204Z" fill="#053E2F" />
        <path d="M103 204C103 200 96 198 81 201V210H98C102 210 104 207 103 204Z" fill="#053E2F" />

        {/* Pointed Elf Ears */}
        <path d="M48 92C36 86 34 96 42 103L49 101Z" fill="url(#elfSkin)" stroke="#C9966E" strokeWidth="1.1" />
        <path d="M102 92C114 86 116 96 108 103L101 101Z" fill="url(#elfSkin)" stroke="#C9966E" strokeWidth="1.1" />

        {/* Head & rosy storybook face */}
        <circle cx="75" cy="96" r="28" fill="url(#elfSkin)" stroke="#C9966E" strokeWidth="1.3" />
        {/* Warm auburn hair tufts */}
        <path d="M49 85C53 74 66 72 75 74C84 72 97 74 101 85C94 79 84 81 75 80C66 81 56 79 49 85Z" fill="#7C3A1D" />
        <path d="M51 87C48 92 50 97 53 98C52 93 53 89 55 86Z" fill="#7C3A1D" />
        <path d="M99 87C102 92 100 97 97 98C98 93 97 89 95 86Z" fill="#7C3A1D" />

        {/* Twinkling eyes */}
        <circle cx="65" cy="96" r="3.4" fill="#2A180D" />
        <circle cx="85" cy="96" r="3.4" fill="#2A180D" />
        <circle cx="63.8" cy="94.7" r="1.2" fill="#FFFFFF" />
        <circle cx="83.8" cy="94.7" r="1.2" fill="#FFFFFF" />
        {/* Rosy cheeks & gentle button nose */}
        <ellipse cx="57" cy="104" rx="5.2" ry="3.2" fill="#E57373" opacity="0.48" />
        <ellipse cx="93" cy="104" rx="5.2" ry="3.2" fill="#E57373" opacity="0.48" />
        <circle cx="75" cy="101.5" r="2.2" fill="#D99472" />
        {/* Cheerful smile */}
        <path d="M67 108C71 113 79 113 83 108" stroke="#6E351A" strokeWidth="2.1" strokeLinecap="round" />

        {/* Pointed Elf Hat with cream fur trim & golden bell */}
        <path
          d="M45 78C46 50 67 24 98 16C94 31 99 44 108 56C106 67 104 75 104 78H45Z"
          fill="url(#elfHatGreen)"
          stroke="#03281E"
          strokeWidth="1.5"
        />
        {/* Crimson hat band */}
        <path d="M46 71C63 66 87 66 104 71L103 77C86 73 64 73 47 77L46 71Z" fill="url(#elfCrimson)" />
        {/* Fluffy cream fur cuff */}
        <rect x="42" y="73" width="66" height="11" rx="5.5" fill="#FDF7EC" stroke="#D8C39E" strokeWidth="1.3" />
        {/* Golden jingle bell on hat tip */}
        <circle cx="101" cy="18" r="6" fill="url(#elfGold)" stroke="#8A6114" strokeWidth="1.2" />
        <path d="M97 19C100 21 103 21 105 18.5" stroke="#785211" strokeWidth="1" strokeLinecap="round" />

        {/* Left Arm holding Glowing Lantern */}
        <path d="M51 136C38 138 33 144 32 151" stroke="#064E3B" strokeWidth="10" strokeLinecap="round" />
        <circle cx="31" cy="130" r="5" fill="#B91C1C" />

        {/* Warm Hanging Lantern */}
        <g>
          {/* Brass handle */}
          <path d="M25 133C25 126 37 126 37 133" stroke="#9A721A" strokeWidth="2" fill="none" />
          {/* Lantern cap */}
          <path d="M22 135H40L37 131H25L22 135Z" fill="#785211" />
          {/* Glowing glass panes */}
          <rect x="23" y="135" width="16" height="22" rx="3" fill="#FEF08A" stroke="#9A721A" strokeWidth="1.8" />
          {/* Candle flame inside lantern */}
          <path d="M31 140C33.5 144 34 148 31 151C28 148 28.5 144 31 140Z" fill="#FFFFFF" />
          <line x1="31" y1="135" x2="31" y2="157" stroke="#9A721A" strokeWidth="1.1" opacity="0.65" />
          {/* Lantern base */}
          <rect x="21" y="156" width="20" height="4.5" rx="2" fill="#785211" />
        </g>

        {/* Right Arm holding Golden Feather Quill */}
        <path d="M99 136C112 138 118 134 122 126" stroke="#064E3B" strokeWidth="10" strokeLinecap="round" />
        <circle cx="122" cy="126" r="5.5" fill="#B91C1C" />

        {/* Golden Quill Feather */}
        <g transform="translate(120, 125) rotate(18)">
          <path
            d="M0 10C1 -14 8 -34 19 -46C18 -26 14 -8 4 6L0 10Z"
            fill="url(#elfGold)"
            stroke="#8A6114"
            strokeWidth="1.1"
          />
          <path d="M-2 15C2 -6 9 -25 18 -44" stroke="#FFF8DC" strokeWidth="1.2" strokeLinecap="round" />
          {/* Nib */}
          <path d="M-3 18L-1 11L2 13L-3 18Z" fill="#4A2712" />
        </g>
      </svg>
    </motion.div>
  );
}

/**
 * Cozy Christmas Gnome (Tomte) in a knitted crimson hat hugging a ribbon-tied wax-sealed envelope.
 */
export function ChristmasGnomeCompanion({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      initial={{ opacity: 0, y: 12, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay: 0.1, ease: 'easeOut' }}
    >
      <svg
        viewBox="0 0 140 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_10px_16px_rgba(32,18,6,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="gnomeHat" x1="30" y1="12" x2="108" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </linearGradient>
          <linearGradient id="gnomeBeard" x1="70" y1="68" x2="70" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF8" />
            <stop offset="100%" stopColor="#E7DAC3" />
          </linearGradient>
          <linearGradient id="gnomeEnvelope" x1="40" y1="88" x2="104" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FBF3E0" />
            <stop offset="100%" stopColor="#EAD6B0" />
          </linearGradient>
          <radialGradient id="gnomeNose" cx="38%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FCD8BD" />
            <stop offset="100%" stopColor="#E19A78" />
          </radialGradient>
        </defs>

        {/* Cozy Pine-Green Body */}
        <ellipse cx="70" cy="112" rx="40" ry="30" fill="#064E3B" stroke="#03281E" strokeWidth="1.5" />

        {/* Little dark boots peeking underneath */}
        <ellipse cx="48" cy="138" rx="13" ry="7" fill="#3B2314" />
        <ellipse cx="92" cy="138" rx="13" ry="7" fill="#3B2314" />

        {/* Fluffy Flowing Tomte Beard */}
        <path
          d="M36 74C34 106 49 131 70 134C91 131 106 106 104 74C92 80 48 80 36 74Z"
          fill="url(#gnomeBeard)"
          stroke="#D3C0A0"
          strokeWidth="1.4"
        />
        {/* Soft beard wave lines */}
        <path d="M52 84C50 96 54 110 60 120" stroke="#D8C7AA" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M88 84C90 96 86 110 80 120" stroke="#D8C7AA" strokeWidth="1.3" strokeLinecap="round" />

        {/* Tall Knitted Crimson Hat */}
        <path
          d="M28 73C32 46 53 16 74 10C92 16 103 34 108 55C110 62 112 69 112 73C96 80 44 80 28 73Z"
          fill="url(#gnomeHat)"
          stroke="#691212"
          strokeWidth="1.5"
        />
        {/* Nordic knit stitch accents on hat */}
        <path
          d="M44 52L49 47L54 52L59 47L64 52L69 47L74 52L79 47L84 52L89 47L94 52"
          stroke="#FDF7EC"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
        <circle cx="64" cy="36" r="2" fill="#FDF7EC" opacity="0.75" />
        <circle cx="77" cy="33" r="2" fill="#FDF7EC" opacity="0.75" />

        {/* Ribbed Cream Knitted Hat Brim */}
        <rect x="26" y="66" width="88" height="14" rx="7" fill="#FDF7EC" stroke="#D4BF9A" strokeWidth="1.4" />
        <path d="M40 67V79M54 67V79M68 67V79M82 67V79M96 67V79" stroke="#DFCEB0" strokeWidth="1.2" />

        {/* Fluffy Pom-Pom on Hat Tip */}
        <circle cx="75" cy="11" r="8" fill="#FDF7EC" stroke="#D4BF9A" strokeWidth="1.3" />

        {/* Round Rosy Tomte Nose peeking right beneath the hat */}
        <ellipse cx="70" cy="82" rx="11.5" ry="9" fill="url(#gnomeNose)" stroke="#C88262" strokeWidth="1.2" />
        <ellipse cx="66.5" cy="79" rx="3.2" ry="2" fill="#FFF3E8" opacity="0.7" />

        {/* Ribbon-Tied Wax-Sealed Envelope hugged in front */}
        <g transform="translate(39, 93) rotate(-4)">
          <rect
            x="0"
            y="0"
            width="62"
            height="40"
            rx="4"
            fill="url(#gnomeEnvelope)"
            stroke="#C29F63"
            strokeWidth="1.5"
          />
          {/* Envelope flap */}
          <path d="M2 2L31 22L60 2" stroke="#C29F63" strokeWidth="1.4" fill="none" />
          {/* Golden ribbon cross */}
          <rect x="28.5" y="0" width="5" height="40" fill="#D4AF37" opacity="0.88" />
          <rect x="0" y="17.5" width="62" height="5" fill="#D4AF37" opacity="0.88" />
          {/* Crimson Wax Seal */}
          <circle cx="31" cy="20" r="7.5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.2" />
          <path d="M31 15.8L32.1 18.6L35 18.8L32.8 20.6L33.5 23.4L31 21.8L28.5 23.4L29.2 20.6L27 18.8L29.9 18.6L31 15.8Z" fill="#FDE047" />
        </g>

        {/* Cozy Pine-Green Mittens hugging the envelope */}
        <ellipse cx="38" cy="114" rx="10" ry="7.5" transform="rotate(-15 38 114)" fill="#0A664C" stroke="#03281E" strokeWidth="1.3" />
        <ellipse cx="102" cy="111" rx="10" ry="7.5" transform="rotate(15 102 111)" fill="#0A664C" stroke="#03281E" strokeWidth="1.3" />
      </svg>
    </motion.div>
  );
}

/**
 * Vintage North Pole Postage Stamp with miniature winking Santa Claus and wavy postmark lines.
 */
export function NorthPolePostageStamp({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none select-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 92" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Wavy sepia postmark cancellation lines extending across the stamp */}
        <g stroke="#7C5634" strokeWidth="1.15" strokeLinecap="round" opacity="0.5">
          <path d="M4 28C12 24 20 32 28 28C36 24 44 32 52 28" />
          <path d="M2 37C10 33 18 41 26 37C34 33 42 41 50 37" />
          <path d="M4 46C12 42 20 50 28 46C36 42 44 50 52 46" />
        </g>
        {/* Circular postmark seal */}
        <g opacity="0.52">
          <circle cx="32" cy="54" r="16" stroke="#7C5634" strokeWidth="1.2" strokeDasharray="2 1.5" />
          <circle cx="32" cy="54" r="11.5" stroke="#7C5634" strokeWidth="0.9" />
          <text x="32" y="52.5" textAnchor="middle" fill="#6B4423" fontSize="5" fontWeight="700" fontFamily="Georgia, serif">
            NORTH
          </text>
          <text x="32" y="59" textAnchor="middle" fill="#6B4423" fontSize="5" fontWeight="700" fontFamily="Georgia, serif">
            POLE
          </text>
        </g>

        {/* Perforated Vintage Postage Stamp Body */}
        <g transform="translate(48, 6) rotate(4)">
          {/* Perforated outer rectangle */}
          <rect
            x="0"
            y="0"
            width="62"
            height="74"
            rx="2"
            fill="#FCF4E3"
            stroke="#C7A66B"
            strokeWidth="2.2"
            strokeDasharray="3.2 2.4"
          />
          {/* Inner crimson vintage frame */}
          <rect x="5" y="5" width="52" height="64" rx="1.5" fill="#FBF0D9" stroke="#B91C1C" strokeWidth="1.3" />
          <rect x="7.5" y="7.5" width="47" height="59" fill="none" stroke="#D4AF37" strokeWidth="0.7" />

          {/* Top stamp header */}
          <text
            x="31"
            y="16.5"
            textAnchor="middle"
            fill="#991B1B"
            fontSize="6.1"
            fontWeight="700"
            letterSpacing="0.8"
            fontFamily="Georgia, serif"
          >
            NORTH POLE
          </text>

          {/* Miniature Winking Santa Claus Portrait */}
          <g transform="translate(31, 39)">
            {/* Portrait circle backdrop */}
            <circle cx="0" cy="0" r="16" fill="#064E3B" stroke="#D4AF37" strokeWidth="1.2" />
            {/* Tiny snow dots */}
            <circle cx="-10" cy="-7" r="1" fill="#FAFAFA" opacity="0.8" />
            <circle cx="11" cy="-5" r="0.9" fill="#FAFAFA" opacity="0.8" />

            {/* Santa's Fluffy Beard */}
            <path d="M-11 2C-11 11 -5 15 0 15C5 15 11 11 11 2C7 5 -7 5 -11 2Z" fill="#FAFAFA" />
            {/* Face */}
            <circle cx="0" cy="-1" r="8.2" fill="#FCD9BD" />
            {/* Santa Hat */}
            <path d="M-9 -5C-7 -13 2 -16 10 -12C8 -8 9 -5 9 -5H-9Z" fill="#B91C1C" />
            <rect x="-10" y="-6.5" width="20" height="3.6" rx="1.8" fill="#FAFAFA" />
            <circle cx="10.5" cy="-11" r="2.6" fill="#FAFAFA" />

            {/* Left twinkling eye & Right WINKING eye */}
            <circle cx="-3.2" cy="-1.2" r="1.2" fill="#2A180D" />
            <path d="M1.4 -1.2C2.4 -2.4 4.2 -2.4 5.2 -1.2" stroke="#2A180D" strokeWidth="1.25" strokeLinecap="round" />

            {/* Rosy nose & cheeks */}
            <circle cx="0" cy="1.2" r="1.7" fill="#DC2626" />
            <circle cx="-5.5" cy="1.5" r="1.5" fill="#F87171" opacity="0.5" />
            <circle cx="5.5" cy="1.5" r="1.5" fill="#F87171" opacity="0.5" />
            {/* Fluffy Mustache */}
            <path d="M-6 3.8C-3.5 1.8 -1 3 0 3.8C1 3 3.5 1.8 6 3.8C4 5.8 1.5 5.4 0 4.5C-1.5 5.4 -4 5.8 -6 3.8Z" fill="#FAFAFA" />
          </g>

          {/* Bottom stamp postage value */}
          <text
            x="31"
            y="63"
            textAnchor="middle"
            fill="#064E3B"
            fontSize="5.4"
            fontWeight="700"
            letterSpacing="0.5"
            fontFamily="Georgia, serif"
          >
            WISH MAIL ★ 25¢
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Adorable Peeking Little Elf & Gingerbread Helper resting on the top-right corner
 * of the Wish-Writing Parchment Modal to warmly greet visitors.
 */
export function PeekingWishHelper({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`pointer-events-none select-none ${className}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
    >
      <svg
        viewBox="0 0 132 82"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_6px_10px_rgba(32,18,6,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="peekFace" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#FDE6CE" />
            <stop offset="100%" stopColor="#F2C6A0" />
          </radialGradient>
          <linearGradient id="peekGinger" x1="88" y1="26" x2="120" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C87A42" />
            <stop offset="100%" stopColor="#9C5424" />
          </linearGradient>
        </defs>

        {/* Little Peeking Elf */}
        <g>
          {/* Pointed Ears */}
          <path d="M23 50C14 45 13 53 19 58L25 56Z" fill="url(#peekFace)" stroke="#C9966E" strokeWidth="1" />
          <path d="M67 50C76 45 77 53 71 58L65 56Z" fill="url(#peekFace)" stroke="#C9966E" strokeWidth="1" />

          {/* Elf Head */}
          <circle cx="45" cy="54" r="22" fill="url(#peekFace)" stroke="#C9966E" strokeWidth="1.2" />
          {/* Eyes & cheerful expression */}
          <circle cx="37.5" cy="53" r="2.7" fill="#2A180D" />
          <circle cx="52.5" cy="53" r="2.7" fill="#2A180D" />
          <circle cx="36.6" cy="52" r="0.95" fill="#FFFFFF" />
          <circle cx="51.6" cy="52" r="0.95" fill="#FFFFFF" />
          <ellipse cx="31.5" cy="59" rx="4" ry="2.4" fill="#E57373" opacity="0.48" />
          <ellipse cx="58.5" cy="59" rx="4" ry="2.4" fill="#E57373" opacity="0.48" />
          <path d="M39 62C42 65.5 48 65.5 51 62" stroke="#6E351A" strokeWidth="1.8" strokeLinecap="round" />

          {/* Green Elf Cap with Crimson Band & Gold Bell */}
          <path d="M20 42C24 22 41 9 67 6C63 17 66 28 70 42H20Z" fill="#064E3B" stroke="#03281E" strokeWidth="1.3" />
          <path d="M21 37C35 33 55 33 69 37V42H21V37Z" fill="#B91C1C" />
          <rect x="19" y="38" width="52" height="8.5" rx="4.2" fill="#FDF7EC" stroke="#D4BF9A" strokeWidth="1.2" />
          <circle cx="69" cy="8.5" r="4.8" fill="#EAB308" stroke="#8A6114" strokeWidth="1" />

          {/* Little crimson mittens gripping the parchment edge */}
          <ellipse cx="26" cy="74" rx="7.5" ry="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.1" />
          <ellipse cx="64" cy="74" rx="7.5" ry="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.1" />
        </g>

        {/* Cheerful Little Gingerbread Buddy peeking beside the elf */}
        <g transform="translate(80, 26) rotate(8)">
          <circle cx="22" cy="18" r="14.5" fill="url(#peekGinger)" stroke="#7A3E18" strokeWidth="1.2" />
          {/* Cookie shoulders */}
          <path d="M6 48C6 34 38 34 38 48Z" fill="url(#peekGinger)" stroke="#7A3E18" strokeWidth="1.2" />
          {/* Royal icing squiggle & face */}
          <circle cx="17" cy="16" r="2" fill="#FAFAFA" />
          <circle cx="27" cy="16" r="2" fill="#FAFAFA" />
          <path d="M16.5 22.5C19 25.5 25 25.5 27.5 22.5" stroke="#FAFAFA" strokeWidth="1.8" strokeLinecap="round" />
          {/* Festive Crimson Bowtie */}
          <path d="M15 34L22 37L15 40V34Z" fill="#B91C1C" />
          <path d="M29 34L22 37L29 40V34Z" fill="#B91C1C" />
          <circle cx="22" cy="37" r="2.2" fill="#FDE047" />
          {/* Gumdrop button */}
          <circle cx="22" cy="44" r="2.2" fill="#059669" />
        </g>

        {/* Tiny floating golden sparkle */}
        <path d="M10 24L11.5 19.5L13 24L17.5 25.5L13 27L11.5 31.5L10 27L5.5 25.5L10 24Z" fill="#FDE047" />
      </svg>
    </motion.div>
  );
}
