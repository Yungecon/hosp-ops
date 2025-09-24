import React from 'react';
import { motion } from 'framer-motion';
import Card from './Card';
import Button from './Button';
import { staggerItemVariants } from '../../utils/animations';

interface ActionCardProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  image?: string;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    loading?: boolean;
    leftIcon?: React.ReactNode;
  }>;
  badge?: {
    text: string;
    variant?: 'success' | 'warning' | 'danger' | 'info';
  };
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const ActionCard: React.FC<ActionCardProps> = ({
  title,
  description,
  icon,
  image,
  actions = [],
  badge,
  loading = false,
  onClick,
  className = '',
}) => {
  const getBadgeColor = (variant: string = 'info') => {
    switch (variant) {
      case 'success':
        return 'bg-success-100 text-success-800 dark:bg-success-900/20 dark:text-success-300';
      case 'warning':
        return 'bg-warning-100 text-warning-800 dark:bg-warning-900/20 dark:text-warning-300';
      case 'danger':
        return 'bg-danger-100 text-danger-800 dark:bg-danger-900/20 dark:text-danger-300';
      case 'info':
      default:
        return 'bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300';
    }
  };

  return (
    <Card
      hover={!!onClick}
      loading={loading}
      onClick={onClick}
      className={className}
      variant="elevated"
    >
      <motion.div
        variants={staggerItemVariants}
        initial="initial"
        animate="animate"
      >
        {/* Header with image or icon */}
        {(image || icon) && (
          <div className="mb-4">
            {image ? (
              <div className="w-full h-32 bg-neutral-100 dark:bg-neutral-800 rounded-lg overflow-hidden">
                <img
                  src={image}
                  alt={title}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : icon ? (
              <div className="flex items-center justify-center w-12 h-12 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="w-6 h-6 text-primary-600 dark:text-primary-400">
                  {icon}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* Badge */}
        {badge && (
          <motion.div
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mb-3 ${getBadgeColor(badge.variant)}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.1 }}
          >
            {badge.text}
          </motion.div>
        )}

        {/* Content */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-text-primary mb-2">
            {title}
          </h3>
          
          {description && (
            <p className="text-text-secondary text-sm leading-relaxed">
              {description}
            </p>
          )}
        </div>

        {/* Actions */}
        {actions.length > 0 && (
          <motion.div
            className="flex flex-wrap gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: 0.2 }}
          >
            {actions.map((action, index) => (
              <Button
                key={index}
                variant={action.variant || 'secondary'}
                size="sm"
                loading={action.loading}
                leftIcon={action.leftIcon}
                onClick={action.onClick}
              >
                {action.label}
              </Button>
            ))}
          </motion.div>
        )}
      </motion.div>
    </Card>
  );
};

export default ActionCard;