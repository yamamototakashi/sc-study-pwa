interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  pressable?: boolean;
  glow?: boolean;
}

export function Card({ children, className = '', onClick, pressable = false, glow = false }: CardProps) {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      onClick={onClick}
      className={`
        bg-cyber-700/60 border border-cyber-600/40 rounded-2xl p-4
        ${pressable || onClick ? 'card-press cursor-pointer active:border-accent-primary/50' : ''}
        ${glow ? 'animate-pulse-glow' : ''}
        ${className}
      `}
    >
      {children}
    </Component>
  );
}
