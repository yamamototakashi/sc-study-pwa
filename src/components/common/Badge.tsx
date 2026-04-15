interface BadgeProps {
  text: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple';
  size?: 'sm' | 'md';
}

const variants = {
  default: 'bg-cyber-600 text-cyber-200',
  success: 'bg-emerald-900/50 text-emerald-400 border border-emerald-700/50',
  warning: 'bg-amber-900/50 text-amber-400 border border-amber-700/50',
  danger: 'bg-red-900/50 text-red-400 border border-red-700/50',
  info: 'bg-blue-900/50 text-blue-400 border border-blue-700/50',
  purple: 'bg-purple-900/50 text-purple-400 border border-purple-700/50',
};

export function Badge({ text, variant = 'default', size = 'sm' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center rounded-full font-medium
        ${variants[variant]}
        ${size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'}
      `}
    >
      {text}
    </span>
  );
}
