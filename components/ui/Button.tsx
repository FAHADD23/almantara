import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'accent' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-[#123b22] focus:ring-primary/30',
  secondary: 'bg-secondary text-white hover:bg-[#31663b] focus:ring-secondary/30',
  accent: 'bg-accent text-[#111827] font-semibold hover:bg-[#b59344] focus:ring-accent/40',
  outline:
    'border border-primary/25 bg-white text-primary hover:bg-surface focus:ring-primary/20',
  ghost: 'bg-transparent text-text-main hover:bg-surface focus:ring-primary/20',
  danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/30',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
