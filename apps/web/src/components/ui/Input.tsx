import { clsx } from 'clsx';
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-1">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-4 py-2.5 bg-bg-surface-elevated border rounded-md text-text-primary placeholder:text-text-secondary/50 font-mono text-lg tracking-wider uppercase',
          error
            ? 'border-error focus:border-error focus:ring-1 focus:ring-error'
            : 'border-[rgba(255,255,255,0.08)] focus:border-accent-primary focus:ring-1 focus:ring-accent-primary',
          'transition-colors duration-200 focus:outline-none',
          className
        )}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-error">{error}</p>
      )}
    </div>
  );
}
