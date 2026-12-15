import logoDev8 from '@/assets/logo-dev8.png';

export type AppLogoVariant = 'sidebar' | 'header' | 'login';

export default function AppLogo({
  variant = 'sidebar',
  showText = true,
  className,
}: {
  variant?: AppLogoVariant;
  showText?: boolean;
  className?: string;
}) {
  return (
    <span className={['th-app-logo', `th-app-logo--${variant}`, className].filter(Boolean).join(' ')}>
      <img
        src={logoDev8}
        alt="PeopleCore"
        className="th-app-logo-img"
        draggable={false}
      />
      {showText && <span className="th-brand-text th-app-logo-name">PeopleCore</span>}
      {variant === 'login' && <span className="pc-login-accent" aria-hidden="true" />}
    </span>
  );
}
