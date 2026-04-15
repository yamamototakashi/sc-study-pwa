interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variantClasses = {
  primary: 'bg-accent-primary text-cyber-900 font-bold hover:bg-cyan-400 active:bg-cyan-300',
  secondary: 'bg-cyber-600 text-cyber-100 hover:bg-cyber-500 active:bg-cyber-400',
  success: 'bg-accent-success text-white font-bold hover:bg-emerald-400 active:bg-emerald-300',
  danger: 'bg-accent-danger text-white font-bold hover:bg-red-400 active:bg-red-300',
  ghost: 'bg-transparent text-cyber-300 hover:text-cyber-100 hover:bg-cyber-700',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-base rounded-xl',
  lg: 'px-6 py-3.5 text-lg rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'card-press'}
        no-select inline-flex items-center justify-center gap-2 transition-colors
        ${className}
      `}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
