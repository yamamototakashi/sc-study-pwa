import { MasteryLevel } from '../../types';
import { getMasteryLevelInfo } from '../../engine';

interface MasteryBadgeProps {
  level: MasteryLevel;
  size?: 'sm' | 'md';
}

export function MasteryBadge({ level, size = 'sm' }: MasteryBadgeProps) {
  const info = getMasteryLevelInfo(level);

  return (
    <span
      className={`
        inline-flex items-center rounded-full font-medium
        ${info.bgColor} ${info.color}
        ${size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'}
      `}
    >
      {info.label}
    </span>
  );
}
