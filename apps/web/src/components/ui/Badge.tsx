import { clsx } from 'clsx';
import type { ReactNode } from 'react';

interface BadgeProps {
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  const variantStyles = {
    success: 'bg-[rgba(76,175,80,0.2)] text-success',
    warning: 'bg-[rgba(255,152,0,0.2)] text-warning',
    error: 'bg-[rgba(244,67,54,0.2)] text-error',
    info: 'bg-[rgba(33,150,243,0.2)] text-info',
    neutral: 'bg-[rgba(136,136,170,0.2)] text-text-secondary',
  };

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
