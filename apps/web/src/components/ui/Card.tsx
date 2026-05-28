import { clsx } from 'clsx';
import type { ReactNode, HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  children: ReactNode;
}

export function Card({ hoverable, children, className, onClick, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'bg-bg-surface-elevated border border-[rgba(255,255,255,0.08)] rounded-md p-4',
        hoverable && 'cursor-pointer hover:border-[rgba(233,69,96,0.3)] hover:bg-[rgba(233,69,96,0.05)] transition-colors duration-200',
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}
