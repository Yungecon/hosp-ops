import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import Card from './Card';

export type TrendDirection = 'up' | 'down' | 'neutral';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    direction: TrendDirection;
    value: string | number;
    label?: string;
  };
  icon?: React.ReactNode;
  loading?: boolean;
  onClick?: () => void;
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  trend,
  icon,
  loading = false,
  onClick,
  className = '',
}) => {
  const getTrendIcon = (direction: TrendDirection) => {
    switch (direction) {
      case 'up':
        return <TrendingUp className="w-4 h-4" />;
      case 'down':
        return <TrendingDown className="w-4 h-4" />;
      case 'neutral':
        return <Minus className="w-4 h-4" />;
    }
  };

  const getTrendColor = (direction: TrendDirection) => {
    switch (direction) {
      case 'up':
        return 'text-success-600 bg-success-50 dark:bg-success-900/20';
      case 'down':
        return 'text-danger-600 bg-danger-50 dark:bg-danger-900/20';
      case 'neutral':
        return 'text-neutral-600 bg-neutral-50 dark:bg-neutral-800';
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
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {icon && (
              <div className="flex-shrink-0 p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
                <div className="w-5 h-5 text-primary-600 dark:text-primary-400">
                  {icon}
                </div>
              </div>
            )}
            <h3 className="text-sm font-medium text-text-secondary uppercase tracking-wide">
              {title}
            </h3>
          </div>
          
          <motion.div
            className="text-3xl font-bold text-text-primary mb-1"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {value}
          </motion.div>
          
          {subtitle && (
            <p className="text-sm text-text-secondary">
              {subtitle}
            </p>
          )}
        </div>

        {trend && (
          <motion.div
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTrendColor(trend.direction)}`}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.2 }}
          >
            {getTrendIcon(trend.direction)}
            <span>{trend.value}</span>
            {trend.label && <span className="ml-1">{trend.label}</span>}
          </motion.div>
        )}
      </div>
    </Card>
  );
};

export default MetricCard;