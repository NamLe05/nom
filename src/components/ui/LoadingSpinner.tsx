import { clsx } from 'clsx';
import { Loader2 } from 'lucide-react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className }: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <Loader2
      className={clsx('animate-spin', sizes[size], className)}
      style={{ color: 'var(--color-accent)' }}
    />
  );
}

export interface LoadingOverlayProps {
  message?: string;
}

export function LoadingOverlay({ message = 'Loading...' }: LoadingOverlayProps) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center backdrop-blur-sm z-10"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
    >
      <LoadingSpinner size="lg" />
      <p
        className="mt-3 text-sm"
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {message}
      </p>
    </div>
  );
}

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={clsx('animate-pulse rounded', className)}
      style={{ backgroundColor: 'var(--color-bg-tertiary)' }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div
      className="rounded-xl p-4 space-y-3"
      style={{
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
      }}
    >
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
