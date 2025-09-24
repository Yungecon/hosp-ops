import React, { forwardRef } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { staggerContainerVariants, staggerItemVariants } from '../../utils/animations';

interface FormProps extends Omit<HTMLMotionProps<'form'>, 'children'> {
  title?: string;
  description?: string;
  loading?: boolean;
  children: React.ReactNode;
}

const Form = forwardRef<HTMLFormElement, FormProps>(
  (
    {
      title,
      description,
      loading = false,
      children,
      className = '',
      ...props
    },
    ref
  ) => {
    return (
      <motion.form
        ref={ref}
        className={`space-y-6 ${className || ''}`}
        variants={staggerContainerVariants}
        initial="initial"
        animate="animate"
        {...props}
      >
        {/* Form Header */}
        {(title || description) && (
          <motion.div
            className="space-y-2"
            variants={staggerItemVariants}
          >
            {title && (
              <h2 className="text-2xl font-bold text-text-primary">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-text-secondary">
                {description}
              </p>
            )}
          </motion.div>
        )}

        {/* Form Content */}
        <motion.div
          className={`space-y-4 ${loading ? 'opacity-60 pointer-events-none' : ''}`}
          variants={staggerItemVariants}
        >
          {children}
        </motion.div>

        {/* Loading Overlay */}
        {loading && (
          <motion.div
            className="absolute inset-0 bg-surface/50 backdrop-blur-sm flex items-center justify-center z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <div className="loading-spinner w-8 h-8" />
          </motion.div>
        )}
      </motion.form>
    );
  }
);

Form.displayName = 'Form';

export default Form;