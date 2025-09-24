import React, { forwardRef, useState } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';
import IconButton from './IconButton';

export type InputVariant = 'default' | 'filled' | 'outlined';
export type InputSize = 'sm' | 'md' | 'lg';
export type InputState = 'default' | 'error' | 'success' | 'disabled';

interface InputProps extends Omit<HTMLMotionProps<'input'>, 'size'> {
  variant?: InputVariant;
  size?: InputSize;
  state?: InputState;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
  showPasswordToggle?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = 'default',
      size = 'md',
      state = 'default',
      label,
      placeholder,
      helperText,
      errorText,
      successText,
      leftIcon,
      rightIcon,
      loading = false,
      fullWidth = false,
      showPasswordToggle = false,
      type = 'text',
      disabled,
      className = '',
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const [isFocused, setIsFocused] = useState(false);

    const isPassword = type === 'password';
    const actualType = isPassword && showPassword ? 'text' : type;
    const isDisabled = disabled || state === 'disabled';
    const hasError = state === 'error' || !!errorText;
    const hasSuccess = state === 'success' || !!successText;

    const baseClasses = 'relative transition-all duration-200 focus:outline-none';
    
    const variantClasses = {
      default: 'bg-surface border border-border rounded-md',
      filled: 'bg-neutral-100 dark:bg-neutral-800 border border-transparent rounded-md',
      outlined: 'bg-transparent border-2 border-border rounded-md',
    };

    const sizeClasses = {
      sm: 'px-3 py-2 text-sm',
      md: 'px-4 py-3 text-base',
      lg: 'px-5 py-4 text-lg',
    };

    const stateClasses = {
      default: 'border-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
      error: 'border-danger-500 focus:border-danger-500 focus:ring-2 focus:ring-danger-500/20',
      success: 'border-success-500 focus:border-success-500 focus:ring-2 focus:ring-success-500/20',
      disabled: 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 cursor-not-allowed opacity-60',
    };

    const iconSizes = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const paddingWithIcons = {
      sm: {
        left: leftIcon ? 'pl-10' : '',
        right: rightIcon || showPasswordToggle ? 'pr-10' : '',
      },
      md: {
        left: leftIcon ? 'pl-12' : '',
        right: rightIcon || showPasswordToggle ? 'pr-12' : '',
      },
      lg: {
        left: leftIcon ? 'pl-14' : '',
        right: rightIcon || showPasswordToggle ? 'pr-14' : '',
      },
    };

    const inputClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      stateClasses[hasError ? 'error' : hasSuccess ? 'success' : isDisabled ? 'disabled' : 'default'],
      paddingWithIcons[size].left,
      paddingWithIcons[size].right,
      fullWidth ? 'w-full' : '',
      'text-text-primary placeholder-text-tertiary',
      className,
    ].filter(Boolean).join(' ');

    const displayText = hasError ? errorText : hasSuccess ? successText : helperText;
    const textColor = hasError ? 'text-danger-600' : hasSuccess ? 'text-success-600' : 'text-text-secondary';

    return (
      <div className={`space-y-2 ${fullWidth ? 'w-full' : ''}`}>
        {/* Label */}
        {label && (
          <motion.label
            className={`block text-sm font-medium ${isDisabled ? 'text-text-tertiary' : 'text-text-primary'}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {label}
          </motion.label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {leftIcon && (
            <div className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${iconSizes[size]} text-text-tertiary pointer-events-none`}>
              {leftIcon}
            </div>
          )}

          {/* Input Field */}
          <motion.input
            ref={ref}
            type={actualType}
            placeholder={placeholder}
            disabled={isDisabled}
            className={inputClasses}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.1 }}
            {...props}
          />

          {/* Right Icon or Password Toggle */}
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
            {loading && (
              <div className={`loading-spinner ${iconSizes[size]}`} />
            )}
            
            {hasError && !loading && (
              <AlertCircle className={`${iconSizes[size]} text-danger-500`} />
            )}
            
            {hasSuccess && !loading && !hasError && (
              <CheckCircle className={`${iconSizes[size]} text-success-500`} />
            )}
            
            {rightIcon && !loading && !hasError && !hasSuccess && (
              <div className={`${iconSizes[size]} text-text-tertiary`}>
                {rightIcon}
              </div>
            )}
            
            {showPasswordToggle && isPassword && (
              <IconButton
                icon={showPassword ? <EyeOff /> : <Eye />}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                size="sm"
                variant="ghost"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              />
            )}
          </div>

          {/* Focus Ring Animation */}
          {isFocused && !isDisabled && (
            <motion.div
              className="absolute inset-0 rounded-md border-2 border-primary-500 pointer-events-none"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 0.3, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
            />
          )}
        </div>

        {/* Helper/Error/Success Text */}
        {displayText && (
          <motion.p
            className={`text-xs ${textColor}`}
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {displayText}
          </motion.p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;