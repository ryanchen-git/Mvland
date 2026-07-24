type IconProps = { className?: string };

export function SearchIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.7" stroke="currentColor" strokeWidth="2" /><path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}

export function PlayIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.4 4.9c0-1.1 1.2-1.8 2.1-1.2l10 6.1a1.4 1.4 0 0 1 0 2.4l-10 6.1a1.4 1.4 0 0 1-2.1-1.2V4.9Z" /></svg>;
}

export function MenuIcon({ className }: IconProps) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>;
}
