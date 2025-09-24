import React, { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, AlertCircle, CheckCircle } from 'lucide-react';

export type SelectVariant = 'default' | 'filled' | 'outlined';
export type SelectSize = 'sm' | 'md' | 'lg';
export type SelectState = 'default' | 'error' | 'success' | 'disabled';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

interface SelectProps {
  variant?: SelectVariant;
  size?: SelectSize;
  state?: SelectState;
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorText?: string;
  successText?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  loading?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  className?: string;
}

const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      variant = 'default',
      size = 'md',
      state = 'default',
      label,
      placeholder = 'Select an option...',
      helperText,
      errorText,
      successText,
      options = [],
      value,
      onChange,
      loading = false,
      fullWidth = false,
      disabled,
      searchable = false,
      clearable = false,
      className = '',
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const isDisabled = disabled || state === 'disabled';
    const hasError = state === 'error' || !!errorText;
    const hasSuccess = state === 'success' || !!successText;

    const selectedOption = options.find(option => option.value === value);

    const filteredOptions = searchable
      ? options.filter(option =>
          option.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : options;

    const baseClasses = 'relative transition-all duration-200 focus:outline-none cursor-pointer';
    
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
      default: 'border-border hover:border-primary-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
      error: 'border-danger-500 focus:border-danger-500 focus:ring-2 focus:ring-danger-500/20',
      success: 'border-success-500 focus:border-success-500 focus:ring-2 focus:ring-success-500/20',
      disabled: 'bg-neutral-100 dark:bg-neutral-800 border-neutral-200 dark:border-neutral-700 cursor-not-allowed opacity-60',
    };

    const selectClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      stateClasses[hasError ? 'error' : hasSuccess ? 'success' : isDisabled ? 'disabled' : 'default'],
      fullWidth ? 'w-full' : '',
      'text-text-primary',
      className,
    ].filter(Boolean).join(' ');

    const displayText = hasError ? errorText : hasSuccess ? successText : helperText;
    const textColor = hasError ? 'text-danger-600' : hasSuccess ? 'text-success-600' : 'text-text-secondary';

    const handleSelect = (optionValue: string) => {
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchTerm('');
    };

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange?.('');
    };

    return (
      <div className={`space-y-2 ${fullWidth ? 'w-full' : ''}`} ref={ref}>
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

        {/* Select Container */}
        <div className="relative">
          <motion.div
            className={selectClasses}
            onClick={() => !isDisabled && setIsOpen(!isOpen)}
            whileTap={{ scale: isDisabled ? 1 : 0.98 }}
            transition={{ duration: 0.1 }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {selectedOption?.icon && (
                  <div className="w-5 h-5 text-text-secondary flex-shrink-0">
                    {selectedOption.icon}
                  </div>
                )}
                <span className={`truncate ${selectedOption ? 'text-text-primary' : 'text-text-tertiary'}`}>
                  {selectedOption ? selectedOption.label : placeholder}
                </span>
              </div>

              <div className="flex items-center gap-2 ml-2">
                {loading && (
                  <div className="loading-spinner w-5 h-5" />
                )}
                
                {hasError && !loading && (
                  <AlertCircle className="w-5 h-5 text-danger-500" />
                )}
                
                {hasSuccess && !loading && !hasError && (
                  <CheckCircle className="w-5 h-5 text-success-500" />
                )}

                {clearable && selectedOption && !loading && (
                  <button
                    onClick={handleClear}
                    className="w-5 h-5 text-text-tertiary hover:text-text-secondary transition-colors"
                  >
                    ×
                  </button>
                )}

                <motion.div
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-5 h-5 text-text-tertiary" />
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Dropdown */}
          <AnimatePresence>
            {isOpen && !isDisabled && (
              <motion.div
                className="absolute z-dropdown mt-1 w-full bg-surface border border-border rounded-md shadow-lg max-h-60 overflow-auto"
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.15 }}
              >
                {searchable && (
                  <div className="p-2 border-b border-border-subtle">
                    <input
                      type="text"
                      placeholder="Search options..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-surface border border-border rounded focus:outline-none focus:border-primary-500"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                )}

                <div className="py-1">
                  {filteredOptions.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-text-tertiary">
                      No options found
                    </div>
                  ) : (
                    filteredOptions.map((option) => (
                      <motion.button
                        key={option.value}
                        className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors ${
                          option.disabled ? 'opacity-50 cursor-not-allowed' : ''
                        } ${
                          option.value === value ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600' : 'text-text-primary'
                        }`}
                        onClick={() => !option.disabled && handleSelect(option.value)}
                        disabled={option.disabled}
                        whileHover={{ x: option.disabled ? 0 : 4 }}
                        transition={{ duration: 0.1 }}
                      >
                        <div className="flex items-center gap-2">
                          {option.icon && (
                            <div className="w-4 h-4 flex-shrink-0">
                              {option.icon}
                            </div>
                          )}
                          <span className="truncate">{option.label}</span>
                        </div>
                        {option.value === value && (
                          <Check className="w-4 h-4 text-primary-600" />
                        )}
                      </motion.button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Backdrop */}
          {isOpen && (
            <div
              className="fixed inset-0 z-overlay"
              onClick={() => setIsOpen(false)}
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

Select.displayName = 'Select';

export default Select;