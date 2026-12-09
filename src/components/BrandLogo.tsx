interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-9 h-9' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      {/* Royal Strategy Shield Base */}
      <path
        d="M 32 4 L 56 13 V 31 C 56 46 44 56 32 60 C 20 56 8 46 8 31 V 13 Z"
        fill="#0F172A"
        stroke="#FBBF24"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M 32 7.5 L 52.5 15.2 V 31 C 52.5 43.5 42 52.2 32 56 C 22 52.2 11.5 43.5 11.5 31 V 15.2 Z"
        fill="none"
        stroke="#38BDF8"
        strokeOpacity="0.25"
        strokeWidth="1"
      />

      {/* Saffron Strategy Crown (Top) */}
      <path
        d="M 15.5 21.5 L 23.5 14 L 32 19.5 L 40.5 14 L 48.5 21.5 L 47 26.5 H 17 Z"
        fill="#FF9933"
        stroke="#FDE68A"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Crisp White Central Arena Band */}
      <path
        d="M 15 27.5 H 49 V 36.5 H 15 Z"
        fill="#FFFFFF"
      />

      {/* India Green Shield Base */}
      <path
        d="M 15.5 37.5 H 48.5 C 46.5 45.5 39.5 51.2 32 54 C 24.5 51.2 17.5 45.5 15.5 37.5 Z"
        fill="#138808"
        stroke="#86EFAC"
        strokeOpacity="0.45"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />

      {/* Tactical Strategy Hub Connector Lines */}
      <g strokeLinecap="round">
        <line x1="18.5" y1="32" x2="45.5" y2="32" stroke="#0F172A" strokeWidth="2.8" />
        <line x1="32" y1="19" x2="32" y2="46.5" stroke="#0F172A" strokeWidth="2.8" />
        <line x1="18.5" y1="32" x2="45.5" y2="32" stroke="#F59E0B" strokeWidth="1.35" />
        <line x1="32" y1="19" x2="32" y2="46.5" stroke="#F59E0B" strokeWidth="1.35" />
      </g>

      {/* Connected Hub Pins */}
      <circle cx="18.5" cy="32" r="2.6" fill="#FACC15" stroke="#0F172A" strokeWidth="1.3" />
      <circle cx="45.5" cy="32" r="2.6" fill="#FACC15" stroke="#0F172A" strokeWidth="1.3" />
      <circle cx="32" cy="18.5" r="2.3" fill="#FACC15" stroke="#0F172A" strokeWidth="1.2" />
      <circle cx="32" cy="46.5" r="2.4" fill="#FACC15" stroke="#0F172A" strokeWidth="1.2" />

      {/* Central Ashoka Chakra Command Core */}
      <circle cx="32" cy="32" r="7.2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
      <g transform="translate(32, 32)" stroke="#000080" fill="none">
        <circle r="5.3" strokeWidth="1.2" />
        <circle r="1.15" fill="#000080" stroke="none" />
        <g strokeWidth="0.8" strokeLinecap="round">
          <line x1="0" y1="-5" x2="0" y2="5" />
          <line x1="-5" y1="0" x2="5" y2="0" />
          <line x1="-3.5" y1="-3.5" x2="3.5" y2="3.5" />
          <line x1="-3.5" y1="3.5" x2="3.5" y2="-3.5" />
          <line x1="-1.9" y1="-4.6" x2="1.9" y2="4.6" />
          <line x1="-4.6" y1="1.9" x2="4.6" y2="-1.9" />
        </g>
      </g>
    </svg>
  );
}
