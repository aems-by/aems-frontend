// Иллюстрации WIKI: инлайн-SVG (без внешних файлов) — векторные,
// весят немного и одинаково читались в светлой и тёмной теме.
// Палитра совпадает с брендовой: #3679ff / #7ea7f9 / #52c41a / #fa8c16.

export function HeroIllustration() {
  return (
    <svg
      className="wiki__svg"
      viewBox="0 0 460 300"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wikiHeroBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      <rect x="20" y="20" width="420" height="260" rx="24" fill="url(#wikiHeroBg)" />

      {/* ноутбук с каталогом */}
      <rect x="110" y="62" width="240" height="150" rx="12" fill="#fff" />
      <rect x="110" y="62" width="240" height="22" rx="12" fill="#eef4ff" />
      <circle cx="126" cy="73" r="4" fill="#ff7875" />
      <circle cx="140" cy="73" r="4" fill="#ffd591" />
      <circle cx="154" cy="73" r="4" fill="#95de64" />
      <rect x="126" y="96" width="96" height="14" rx="7" fill="#dbe7ff" />
      <rect x="126" y="122" width="104" height="44" rx="8" fill="#f2f6ff" stroke="#c9dbff" />
      <rect x="240" y="122" width="104" height="44" rx="8" fill="#f2f6ff" stroke="#c9dbff" />
      <rect x="126" y="176" width="64" height="14" rx="7" fill="#52c41a" opacity="0.9" />
      <rect x="200" y="176" width="52" height="14" rx="7" fill="#dbe7ff" />
      <rect x="95" y="212" width="270" height="14" rx="7" fill="#2f5fc0" />

      {/* участник указывает на экран */}
      <path d="M372 152 L330 140" stroke="#ffc9a3" strokeWidth="13" strokeLinecap="round" />
      <rect x="368" y="130" width="46" height="66" rx="23" fill="#3679ff" />
      <circle cx="391" cy="106" r="19" fill="#ffc9a3" />
      <path d="M374 100 q17 -22 34 0 q-6 -14 -17 -14 q-11 0 -17 14" fill="#3d3d3d" />

      {/* сертификат */}
      <g>
        <rect x="36" y="66" width="76" height="58" rx="9" fill="#fff" stroke="#c9dbff" />
        <rect x="48" y="80" width="44" height="7" rx="3.5" fill="#dbe7ff" />
        <rect x="48" y="93" width="32" height="7" rx="3.5" fill="#eef4ff" />
        <circle cx="96" cy="106" r="11" fill="#faad14" />
        <path d="M92 116 l4 12 l4 -12" fill="#ff7875" />
      </g>

      {/* календарь */}
      <g>
        <rect x="304" y="24" width="74" height="62" rx="9" fill="#fff" />
        <rect x="304" y="24" width="74" height="18" rx="9" fill="#3679ff" />
        <circle cx="322" cy="56" r="5" fill="#dbe7ff" />
        <circle cx="341" cy="56" r="5" fill="#3679ff" />
        <circle cx="360" cy="56" r="5" fill="#dbe7ff" />
        <circle cx="322" cy="72" r="5" fill="#dbe7ff" />
        <circle cx="341" cy="72" r="5" fill="#dbe7ff" />
        <circle cx="360" cy="72" r="5" fill="#95de64" />
      </g>

      {/* галочка-подтверждение */}
      <circle cx="72" cy="186" r="22" fill="#52c41a" />
      <path
        d="M62 186 l7 8 l14 -16"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function ParticipantIllustration() {
  return (
    <svg
      className="wiki__svg"
      viewBox="0 0 260 200"
      role="img"
      aria-hidden="true"
    >
      <circle cx="130" cy="100" r="92" fill="#eef4ff" />
      {/* ноутбук */}
      <rect x="96" y="106" width="118" height="66" rx="8" fill="#fff" stroke="#c9dbff" />
      <rect x="106" y="116" width="60" height="8" rx="4" fill="#dbe7ff" />
      <rect x="106" y="130" width="98" height="8" rx="4" fill="#f2f6ff" />
      <rect x="106" y="144" width="74" height="8" rx="4" fill="#f2f6ff" />
      <rect x="88" y="172" width="134" height="10" rx="5" fill="#2f5fc0" />
      {/* человек */}
      <path d="M74 146 q0 -34 28 -34 q28 0 28 34 l0 30 l-56 0 z" fill="#3679ff" />
      <circle cx="102" cy="86" r="19" fill="#ffc9a3" />
      <path d="M84 82 q18 -24 36 0 q-6 -15 -18 -15 q-12 0 -18 15" fill="#3d3d3d" />
      {/* конверт */}
      <g>
        <rect x="24" y="132" width="56" height="38" rx="7" fill="#fff" stroke="#c9dbff" />
        <path d="M24 138 l28 18 l28 -18" fill="none" stroke="#7ea7f9" strokeWidth="4" />
      </g>
      {/* большая галочка */}
      <circle cx="196" cy="58" r="26" fill="#52c41a" />
      <path
        d="M184 58 l9 10 l16 -19"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

export function OrganizerIllustration() {
  return (
    <svg
      className="wiki__svg"
      viewBox="0 0 260 200"
      role="img"
      aria-hidden="true"
    >
      <circle cx="130" cy="100" r="92" fill="#fff3e6" />
      {/* доска-панель */}
      <rect x="74" y="40" width="150" height="112" rx="10" fill="#fff" stroke="#ffd591" />
      <rect x="86" y="54" width="70" height="10" rx="5" fill="#ffd591" />
      <rect x="86" y="74" width="126" height="26" rx="7" fill="#f2f6ff" stroke="#c9dbff" />
      <rect x="86" y="108" width="126" height="26" rx="7" fill="#f2f6ff" stroke="#c9dbff" />
      <circle cx="200" cy="87" r="8" fill="#52c41a" />
      <circle cx="200" cy="121" r="8" fill="#dbe7ff" />
      {/* организатор */}
      <path d="M28 168 q0 -36 26 -36 q26 0 26 36 l0 20 l-52 0 z" fill="#fa8c16" />
      <circle cx="54" cy="106" r="19" fill="#ffc9a3" />
      <path d="M36 102 q18 -24 36 0 q-6 -15 -18 -15 q-12 0 -18 15" fill="#3d3d3d" />
      {/* указка на доску */}
      <path d="M76 138 L112 126" stroke="#ffc9a3" strokeWidth="13" strokeLinecap="round" />
      {/* шестерёнка-настройки */}
      <g>
        <circle cx="212" cy="170" r="18" fill="#3679ff" />
        <circle cx="212" cy="170" r="7" fill="#fff" />
        <rect x="209" y="146" width="6" height="10" rx="3" fill="#3679ff" />
        <rect x="209" y="184" width="6" height="10" rx="3" fill="#3679ff" />
        <rect x="188" y="167" width="10" height="6" rx="3" fill="#3679ff" />
        <rect x="226" y="167" width="10" height="6" rx="3" fill="#3679ff" />
      </g>
    </svg>
  );
}
