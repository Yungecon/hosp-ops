import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { buttonVariants } from '../../utils/animations';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'warning';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'size'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      ...props
    },
    ref
  ) => {
    const baseClasses = 'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden';
    
    const variantClasses = {
      primary: 'bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white shadow-md hover:shadow-lg focus:ring-primary-500 border border-transparent',
      secondary: 'bg-surface border border-border hover:bg-neutral-50 dark:hover:bg-neutral-700 text-text-primary shadow-sm hover:shadow-md focus:ring-primary-500',
      ghost: 'bg-transparent hover:bg-neutral-100 dark:hover:bg-neutral-800 text-text-secondary hover:text-text-primary focus:ring-primary-500 border border-transparent',
      danger: 'bg-gradient-to-r from-danger-500 to-danger-600 hover:from-danger-600 hover:to-danger-700 text-white shadow-md hover:shadow-lg focus:ring-danger-500 border border-transparent',
      success: 'bg-gradient-to-r from-success-500 to-success-600 hover:from-success-600 hover:to-success-700 text-white shadow-md hover:shadow-lg focus:ring-success-500 border border-transparent',
      warning: 'bg-gradient-to-r from-warning-500 to-warning-600 hover:from-warning-600 hover:to-warning-700 text-white shadow-md hover:shadow-lg focus:ring-warning-500 border border-transparent',
    };

    const sizeClasses = {
      sm: 'px-3 py-1.5 text-sm gap-1.5',
      md: 'px-4 py-2 text-base gap-2',
      lg: 'px-6 py-3 text-lg gap-2.5',
      xl: 'px-8 py-4 text-xl gap-3',
    };

    const iconSizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
      xl: 'w-7 h-7',
    };

    const combinedClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      fullWidth ? 'w-full' : '',
      className,
    ].filter(Boolean).join(' ');

    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        className={combinedClasses}
        disabled={isDisabled}
        variants={buttonVariants}
        initial="initial"
        whileHover={!isDisabled ? "hover" : undefined}
        whileTap={!isDisabled ? "tap" : undefined}
        {...props}
      >
        {/* Loading overlay */}
        {loading && (
          <motion.div
            className="absolute inset-0 flex items-center justify-center bg-inherit rounded-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.15 }}
          >
            <Loader2 className={`${iconSizes[size]} animate-spin`} />
            {loadingText && (
              <span className="ml-2">{loadingText}</span>
            )}
          </motion.div>
        )}

        {/* Button content */}
        <motion.div
          className={`flex items-center justify-center gap-inherit ${loading ? 'opacity-0' : 'opacity-100'}`}
          transition={{ duration: 0.15 }}
        >
          {leftIcon && (
            <span className={`flex-shrink-0 ${iconSizes[size]}`}>
              {leftIcon}
            </span>
          )}
          
          <span className="flex-1 text-center">
            {children}
          </span>
          
          {rightIcon && (
            <span className={`flex-shrink-0 ${iconSizes[size]}`}>
              {rightIcon}
            </span>
          )}
        </motion.div>

        {/* Ripple effect for primary and danger variants */}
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

Button.displayName = 'Button';

export default Button;