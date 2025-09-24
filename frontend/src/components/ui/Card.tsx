import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cardVariants } from '../../utils/animations';

export type CardVariant = 'default' | 'elevated' | 'outlined' | 'filled';
export type CardSize = 'sm' | 'md' | 'lg' | 'xl';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'size'> {
  variant?: CardVariant;
  size?: CardSize;
  hover?: boolean;
  loading?: boolean;
  children: React.ReactNode;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      size = 'md',
      hover = false,
      loading = false,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'bg-surface rounded-md border transition-all duration-200 relative overflow-hidden';
    
    const variantClasses = {
      default: 'border-border-subtle shadow-sm',
      elevated: 'border-border-subtle shadow-lg',
      outlined: 'border-border shadow-none',
      filled: 'border-transparent shadow-md bg-gradient-to-br from-surface to-neutral-50 dark:from-surface-elevated dark:to-neutral-800',
    };

    const sizeClasses = {
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
      xl: 'p-10',
    };

    const hoverClasses = hover 
      ? 'cursor-pointer hover:shadow-lg hover:-translate-y-1 hover:border-primary-200 dark:hover:border-primary-700' 
      : '';

    const combinedClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      hoverClasses,
      className,
    ].filter(Boolean).join(' ');

    return (
      <motion.div
        ref={ref}
        className={combinedClasses}
        variants={hover ? cardVariants : undefined}
        initial={hover ? "initial" : undefined}
        whileHover={hover ? "hover" : undefined}
        whileTap={hover ? "tap" : undefined}
        {...props}
      >
        {/* Loading overlay */}
        {loading && (
          <motion.div
            className="absolute inset-0 bg-surface/80 backdrop-blur-sm flex items-center justify-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="loading-spinner w-8 h-8" />
          </motion.div>
        )}

        {/* Card content */}
        <motion.div
          className={loading ? 'opacity-50' : 'opacity-100'}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export default Card;