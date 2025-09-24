import React, { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Minus } from 'lucide-react';

export type CheckboxSize = 'sm' | 'md' | 'lg';
export type CheckboxState = 'default' | 'error' | 'disabled';

interface CheckboxProps {
  size?: CheckboxSize;
  state?: CheckboxState;
  label?: string;
  description?: string;
  checked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
  id?: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      size = 'md',
      state = 'default',
      label,
      description,
      checked = false,
      indeterminate = false,
      onChange,
      disabled,
      className = '',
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

    const iconSizes = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5',
    };

    const textSizes = {
      sm: 'text-sm',
      md: 'text-base',
      lg: 'text-lg',
    };

    const baseClasses = 'rounded border-2 transition-all duration-200 flex items-center justify-center cursor-pointer';
    
    const stateClasses = {
      default: checked || indeterminate 
        ? 'bg-primary-500 border-primary-500 text-white' 
        : 'bg-surface border-border hover:border-primary-300',
      error: checked || indeterminate
        ? 'bg-danger-500 border-danger-500 text-white'
        : 'bg-surface border-danger-500',
      disabled: checked || indeterminate
        ? 'bg-neutral-300 border-neutral-300 text-neutral-500 cursor-not-allowed'
        : 'bg-neutral-100 border-neutral-300 cursor-not-allowed',
    };

    const checkboxClasses = [
      baseClasses,
      sizeClasses[size],
      stateClasses[hasError ? 'error' : isDisabled ? 'disabled' : 'default'],
    ].filter(Boolean).join(' ');

    const handleChange = () => {
      if (!isDisabled) {
        onChange?.(!checked);
      }
    };

    const checkboxId = id || `checkbox-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={`flex items-start gap-3 ${className}`}>
        <div className="flex items-center">
          <input
            ref={ref}
            type="checkbox"
            id={checkboxId}
            checked={checked}
            onChange={handleChange}
            disabled={isDisabled}
            className="sr-only"
            {...props}
          />
          
          <motion.label
            htmlFor={checkboxId}
            className={checkboxClasses}
            whileHover={!isDisabled ? { scale: 1.05 } : {}}
            whileTap={!isDisabled ? { scale: 0.95 } : {}}
            transition={{ duration: 0.1 }}
          >
            <AnimatePresence mode="wait">
              {indeterminate ? (
                <motion.div
                  key="indeterminate"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Minus className={iconSizes[size]} />
                </motion.div>
              ) : checked ? (
                <motion.div
                  key="checked"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Check className={iconSizes[size]} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.label>
        </div>

        {(label || description) && (
          <div className="flex-1 min-w-0">
            {label && (
              <motion.label
                htmlFor={checkboxId}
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

Checkbox.displayName = 'Checkbox';

export default Checkbox;