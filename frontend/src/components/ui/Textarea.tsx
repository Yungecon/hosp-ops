import React, { forwardRef, useState } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { AlertCircle, CheckCircle } from 'lucide-react';

export type TextareaVariant = 'default' | 'filled' | 'outlined';
export type TextareaSize = 'sm' | 'md' | 'lg';
export type TextareaState = 'default' | 'error' | 'success' | 'disabled';

interface TextareaProps extends Omit<HTMLMotionProps<'textarea'>, 'size'> {
  variant?: TextareaVariant;
  size?: TextareaSize;
  state?: TextareaState;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  loading?: boolean;
  fullWidth?: boolean;
  rows?: number;
  maxLength?: number;
  showCharCount?: boolean;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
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
      loading = false,
      fullWidth = false,
      rows = 4,
      maxLength,
      showCharCount = false,
      resize = 'vertical',
      disabled,
      className = '',
      value,
      ...props
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [charCount, setCharCount] = useState(
      typeof value === 'string' ? value.length : 0
    );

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

    const resizeClasses = {
      none: 'resize-none',
      vertical: 'resize-y',
      horizontal: 'resize-x',
      both: 'resize',
    };

    const textareaClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      stateClasses[hasError ? 'error' : hasSuccess ? 'success' : isDisabled ? 'disabled' : 'default'],
      resizeClasses[resize],
      fullWidth ? 'w-full' : '',
      'text-text-primary placeholder-text-tertiary',
      className,
    ].filter(Boolean).join(' ');

    const displayText = hasError ? errorText : hasSuccess ? successText : helperText;
    const textColor = hasError ? 'text-danger-600' : hasSuccess ? 'text-success-600' : 'text-text-secondary';

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      if (showCharCount || maxLength) {
        setCharCount(e.target.value.length);
      }
      props.onChange?.(e);
    };

    const isOverLimit = maxLength && charCount > maxLength;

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

        {/* Textarea Container */}
        <div className="relative">
          <motion.textarea
            ref={ref}
            rows={rows}
            placeholder={placeholder}
            disabled={isDisabled}
            maxLength={maxLength}
            className={textareaClasses}
            value={value}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            onChange={handleChange}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.1 }}
            {...props}
          />

          {/* Status Icons */}
          <div className="absolute top-3 right-3 flex items-center gap-2">
            {loading && (
              <div className="loading-spinner w-5 h-5" />
            )}
            
            {hasError && !loading && (
              <AlertCircle className="w-5 h-5 text-danger-500" />
            )}
            
            {hasSuccess && !loading && !hasError && (
              <CheckCircle className="w-5 h-5 text-success-500" />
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

        {/* Footer with helper text and character count */}
        <div className="flex justify-between items-start">
          {displayText && (
            <motion.p
              className={`text-xs ${textColor} flex-1`}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {displayText}
            </motion.p>
          )}

          {(showCharCount || maxLength) && (
            <motion.p
              className={`text-xs ml-2 ${
                isOverLimit ? 'text-danger-600' : 'text-text-tertiary'
              }`}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              {charCount}{maxLength && `/${maxLength}`}
            </motion.p>
          )}
        </div>
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;