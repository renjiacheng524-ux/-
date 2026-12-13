import { ArrowLeftRight } from 'lucide-react';
import './edition-link.css';

export function EditionLink({ to, floating = false }: { to: 'classic' | 'express'; floating?: boolean }) {
  const classic = to === 'classic';
  const label = classic ? '原版' : '嘉诚号';
  return (
    <a
      className={`edition-link to-${to}${floating ? ' edition-floating' : ''}`}
      href={classic ? './' : './express.html'}
      aria-label={`切换到${label}`}
      title={`切换到${label}`}
    >
      <ArrowLeftRight size={15} aria-hidden="true" />
      <span>
        <span className="edition-verb">切换到</span>
        {label}
      </span>
    </a>
  );
}
