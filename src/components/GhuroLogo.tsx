import logoLightPurple from '../assets/images/ghuro_logo_light_purple.png';

interface GhuroLogoProps {
  variant?: 'dark' | 'light';
  size?: 'nav' | 'footer' | 'card';
  showTagline?: boolean;
  className?: string;
}

export function GhuroLogo({
  variant = 'dark',
  size = 'nav',
  showTagline = false,
  className = '',
}: GhuroLogoProps) {
  const circleSizeClass =
    size === 'footer'
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : size === 'card'
        ? 'w-20 h-20 sm:w-24 sm:h-24'
        : 'w-14 h-14 sm:w-[64px] sm:h-[64px]';

  const isLight = variant === 'light';

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`${circleSizeClass} rounded-full bg-[#7A52EC] inline-flex items-center justify-center overflow-hidden shrink-0 shadow-[0_6px_18px_rgba(122,82,236,0.28)] ring-2 ring-white/30`}
      >
        <img
          src={logoLightPurple}
          alt="Ghuro"
          className="w-[86%] h-auto object-contain select-none"
        />
      </span>
      {showTagline && (
        <span
          className={`hidden sm:inline text-[12px] font-medium tracking-[0.02em] ${
            isLight ? 'text-white/75' : 'text-ink-secondary'
          }`}
        >
          North Bengal
        </span>
      )}
    </span>
  );
}
