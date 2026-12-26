import React from 'react';

interface LogoMarkProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export const LogoMark: React.FC<LogoMarkProps> = ({
  className = '',
  size = 40,
  glow = true,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${glow ? 'drop-shadow-[0_0_12px_rgba(198,255,0,0.65)]' : ''}`}
    >
      {/* Outer Hexagonal Plate */}
      <polygon
        points="50,6 88,28 88,72 50,94 12,72 12,28"
        fill="#111116"
        stroke="#C6FF00"
        strokeWidth="6"
        strokeLinejoin="round"
      />

      {/* Inner Recessed Hexagon Ring */}
      <polygon
        points="50,16 78,32 78,68 50,84 22,68 22,32"
        fill="#171720"
        stroke="rgba(198, 255, 0, 0.3)"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Center Grip Bore */}
      <circle cx="50" cy="50" r="14" fill="#07070A" stroke="#C6FF00" strokeWidth="2.5" />

      {/* Forged Lightning Bolt Cutout */}
      <polygon
        points="54,20 36,49 48,49 44,80 66,45 53,45"
        fill="#C6FF00"
      />
    </svg>
  );
};

