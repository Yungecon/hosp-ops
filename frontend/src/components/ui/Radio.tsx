import React, { forwardRef } from 'react';
import { motion } from 'framer-motion';

export type RadioSize = 'sm' | 'md' | 'lg';
export type RadioState = 'default' | 'error' | 'disabled';

interface RadioProps {
  size?: RadioSize;
  state?: RadioState;
  label?: string;
  description?: string;
  value: string;
  checked?: boolean;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  name?: string;
  id?: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      size = 'md',
      state = 'default',
      label,
      description,
      value,
      checked = false,
      onChange,
      disabled,
      className = '',
      name,
      id,
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || state === 'disabled';
    const hasError = state === 'error';

    const sizeClasses = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    const dotSizes = {
      sm: 'w-2 h-2',
      md: 'w-2.5 h-2.5',
      lg: 'w-3 h-3',
    };

    const textSizes = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    };

    const baseClasses = 'rounded-full border-2 transition-all duration-200 flex items-center justify-center cursor-pointer';
    
    const stateClasses = {
      default: checked 
        ? 'bg-primary-500 border-primary-500' 
        : 'bg-surface border-border hover:border-primary-300',
      error: checked
        ? 'bg-danger-500 border-danger-500'
        : 'bg-surface border-danger-500',
      disabled: checked
        ? 'bg-neutral-300 border-neutral-300 cursor-not-allowed'
        : 'bg-neutral-100 border-neutral-300 cursor-not-allowed',
    };

    const radioClasses = [
      baseClasses,
      sizeClasses[size],
      stateClasses[hasError ? 'error' : isDisabled ? 'disabled' : 'default'],
    ].filter(Boolean).join(' ');

    const handleChange = () => {
      if (!isDisabled) {
        onChange?.(value);
      }
    };

    const radioId = id || `radio-${value}-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={`flex items-start gap-3 ${className}`}>
        <div className="flex items-center">
          <input
            ref={ref}
            type="radio"
            id={radioId}
            name={name}
            value={value}
            checked={checked}
            onChange={handleChange}
            disabled={isDisabled}
            className="sr-only"
            {...props}
          />
          
          <motion.label
            htmlFor={radioId}
            className={radioClasses}
            whileHover={!isDisabled ? { scale: 1.05 } : {}}
            whileTap={!isDisabled ? { scale: 0.95 } : {}}
            transition={{ duration: 0.1 }}
          >
            {checked && (
              <motion.div
                className={`${dotSizes[size]} bg-white rounded-full`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            )}
          </motion.label>
        </div>

        {(label || description) && (
          <div className="flex-1 min-w-0">
            {label && (
              <motion.label
                htmlFor={radioId}
                className={`block font-medium cursor-pointer ${textSizes[size]} ${
                  isDisabled ? 'text-text-tertiary' : hasError ? 'text-danger-600' : 'text-text-primary'
                }`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              >
                {label}
              </motion.label>
            )}
            
            {description && (
              <motion.p
                className={`mt-1 text-xs ${
                  isDisabled ? 'text-text-tertiary' : hasError ? 'text-danger-500' : 'text-text-secondary'
                }`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: 0.1 }}
              >
                {description}
              </motion.p>
            )}
          </div>
        )}
      </div>
    );
  }
);

Radio.displayName = 'Radio';

export default Radio;