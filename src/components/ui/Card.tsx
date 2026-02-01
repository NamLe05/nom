import { HTMLAttributes, forwardRef } from 'react';
import { clsx } from 'clsx';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hover?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant = 'default',
      padding = 'md',
      hover = false,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const paddings = {
      none: '',
      sm: 'p-3',
      md: 'p-4',
      lg: 'p-6',
    };

    const getStyle = () => {
      const base: React.CSSProperties = {
        backgroundColor: 'var(--color-bg-secondary)',
        border: '1px solid var(--color-border)',
        ...style,
      };

      if (variant === 'elevated') {
        base.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)';
      }

      if (variant === 'outlined') {
        base.backgroundColor = 'transparent';
      }

      return base;
    };

    return (
      <div
        ref={ref}
        className={clsx(
          'rounded-xl',
          paddings[padding],
          hover && 'transition-all duration-150 hover:border-[var(--color-border-hover)]',
          className
        )}
        style={getStyle()}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

// Card sub-components
export const CardHeader = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx('flex items-center justify-between mb-4', className)}
    {...props}
  />
));
CardHeader.displayName = 'CardHeader';

export const CardTitle = forwardRef<
  HTMLHeadingElement,
  HTMLAttributes<HTMLHeadingElement>
>(({ className, style, ...props }, ref) => (
  <h3
    ref={ref}
    className={clsx('text-base font-semibold', className)}
    style={{ color: 'var(--color-text-primary)', ...style }}
    {...props}
  />
));
CardTitle.displayName = 'CardTitle';

export const CardDescription = forwardRef<
  HTMLParagraphElement,
  HTMLAttributes<HTMLParagraphElement>
>(({ className, style, ...props }, ref) => (
  <p
    ref={ref}
    className={clsx('text-sm', className)}
    style={{ color: 'var(--color-text-secondary)', ...style }}
    {...props}
  />
));
CardDescription.displayName = 'CardDescription';

export const CardContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={clsx('', className)} {...props} />
));
CardContent.displayName = 'CardContent';

export const CardFooter = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, style, ...props }, ref) => (
  <div
    ref={ref}
    className={clsx('flex items-center justify-end gap-2 mt-4 pt-4', className)}
    style={{ borderTop: '1px solid var(--color-border)', ...style }}
    {...props}
  />
));
CardFooter.displayName = 'CardFooter';
