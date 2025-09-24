import React from 'react';
import { motion } from 'framer-motion';
import Radio, { RadioSize, RadioState } from './Radio';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  size?: RadioSize;
  state?: RadioState;
  label?: string;
  helperText?: string;
  errorText?: string;
  orientation?: 'vertical' | 'horizontal';
  spacing?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  options,
  value,
  onChange,
  size = 'md',
  state = 'default',
  label,
  helperText,
  errorText,
  orientation = 'vertical',
  spacing = 'md',
  disabled = false,
  className = '',
}) => {
  const isDisabled = disabled || state === 'disabled';
  const hasError = state === 'error' || !!errorText;

  const orientationClasses = {
    vertical: 'flex-col',
    horizontal: 'flex-row flex-wrap',
  };

  const spacingClasses = {
    sm: orientation === 'vertical' ? 'space-y-2' : 'gap-4',
    md: orientation === 'vertical' ? 'space-y-3' : 'gap-6',
    lg: orientation === 'vertical' ? 'space-y-4' : 'gap-8',
  };

  const containerClasses = [
    'flex',
    orientationClasses[orientation],
    spacingClasses[spacing],
  ].filter(Boolean).join(' ');

  const displayText = hasError ? errorText : helperText;
  const textColor = hasError ? 'text-danger-600' : 'text-text-secondary';

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Label */}
      {label && (
        <motion.legend
          className={`block text-sm font-medium ${
            isDisabled ? 'text-text-tertiary' : 'text-text-primary'
          }`}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {label}
        </motion.legend>
      )}

      {/* Radio Options */}
      <motion.div
        className={containerClasses}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {options.map((option, index) => (
          <motion.div
            key={option.value}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: 0.1 + index * 0.05 }}
          >
            <Radio
              name={name}
              value={option.value}
              label={option.label}
              description={option.description}
              checked={value === option.value}
              onChange={onChange}
              size={size}
              state={hasError ? 'error' : state}
              disabled={isDisabled || option.disabled}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Helper/Error Text */}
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
};

export default RadioGroup;