interface ProgressBarProps {
  value: number; // 0-100
  max?: number;
  color?: 'cyan' | 'green' | 'amber' | 'red' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
}

const colorClasses = {
  cyan: 'bg-accent-primary',
  green: 'bg-accent-success',
  amber: 'bg-accent-warning',
  red: 'bg-accent-danger',
  purple: 'bg-accent-secondary',
};

const sizeClasses = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export function ProgressBar({
  value,
  max = 100,
  color = 'cyan',
  size = 'md',
  showLabel = false,
  label,
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex justify-between items-center mb-1">
          {label && <span className="text-xs text-cyber-300">{label}</span>}
          {showLabel && (
            <span className="text-xs text-cyber-400 font-mono">{Math.round(percentage)}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-cyber-600/50 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`${colorClasses[color]} rounded-full transition-all duration-500 ease-out ${sizeClasses[size]}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
