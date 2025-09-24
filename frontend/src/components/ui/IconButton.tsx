import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { buttonVariants } from '../../utils/animations';
import { Loader2 } from 'lucide-react';

export type IconButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'warning';
export type IconButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'size'> {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  loading?: boolean;
  icon: React.ReactNode;
  'aria-label': string; // Required for accessibility
}

const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      variant = 'ghost',
      size = 'md',
      loading = false,
      icon,
      disabled,
      className = '',
      'aria-label': ariaLabel,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden';
    
    const variantClasses = {
      primary: 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-md hover:shadow-lg focus:ring-primary-500',
      secondary: 'bg-surface border border-border hover:bg-neutral-50 dark:hover:bg-neutral-700 text-text-primary shadow-sm hover:shadow-md focus:ring-primary-500',
      ghost: 'bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary hover:text-text-primary focus:ring-primary-500',
      danger: 'bg-gradient-to-r from-danger-500 to-danger-600 hover:from-danger-600 hover:to-danger-700 text-white shadow-md hover:shadow-lg focus:ring-danger-500',
      success: 'bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700 text-white shadow-md hover:shadow-lg focus:ring-success-500',
      warning: 'bg-gradient-to-r from-warning-500 to-warning-600 hover:from-warning-600 hover:to-warning-700 text-white shadow-md hover:shadow-lg focus:ring-warning-500',
    };

    const sizeClasses = {
      sm: 'p-1.5',
      md: 'p-2',
      lg: 'p-3',
      xl: 'p-4',
    };

    const iconSizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
      xl: 'w-8 h-8',
    };

    const combinedClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      className,
    ].filter(Boolean).join(' ');

    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        className={combinedClasses}
        disabled={isDisabled}
        aria-label={ariaLabel}
        variants={buttonVariants}
        initial="initial"
        whileHover={!isDisabled ? "hover" : undefined}
        whileTap={!isDisabled ? "tap" : undefined}
        {...props}
      >
        {loading ? (
          <Loader2 className={`${iconSizes[size]} animate-spin`} />
        ) : (
          <span className={iconSizes[size]}>
            {icon}
          </span>
        )}

        {/* Ripple effect for solid variants */}
        {(variant === 'primary' || variant === 'danger' || variant === 'success' || variant === 'warning') && (
          <motion.div
            className="absolute inset-0 bg-white opacity-0 rounded-md"
            whileTap={{ opacity: 0.1 }}
            transition={{ duration: 0.1 }}
          />
        )}
      </motion.button>
    );
  }
);

IconButton.displayName = 'IconButton';

export default IconButton;