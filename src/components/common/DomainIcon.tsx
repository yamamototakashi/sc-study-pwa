import { DOMAINS } from '../../types';

interface DomainIconProps {
  domainId: string;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function DomainIcon({ domainId, showLabel = false, size = 'md' }: DomainIconProps) {
  const domain = DOMAINS.find((d) => d.id === domainId);
  if (!domain) return null;

  const sizeClasses = {
    sm: 'w-6 h-6 text-sm',
    md: 'w-8 h-8 text-lg',
    lg: 'w-10 h-10 text-xl',
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} flex items-center justify-center rounded-lg bg-cyber-600/50`}
      >
        {domain.icon}
      </div>
      {showLabel && (
        <span className="text-sm text-cyber-200">{domain.name}</span>
      )}
    </div>
  );
}
