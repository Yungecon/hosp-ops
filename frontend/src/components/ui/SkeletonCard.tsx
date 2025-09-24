import React from 'react';
import { motion } from 'framer-motion';
import Card from './Card';

interface SkeletonCardProps {
  variant?: 'metric' | 'chart' | 'action' | 'list';
  className?: string;
}

const SkeletonCard: React.FC<SkeletonCardProps> = ({
  variant = 'metric',
  className = '',
}) => {
  const renderMetricSkeleton = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-lg" />
        <div className="skeleton h-4 w-24" />
      </div>
      <div className="skeleton h-8 w-32" />
      <div className="skeleton h-3 w-20" />
    </div>
  );

  const renderChartSkeleton = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <div className="skeleton h-5 w-32" />
          <div className="skeleton h-3 w-24" />
        </div>
        <div className="skeleton w-8 h-8 rounded" />
      </div>
      <div className="skeleton h-48 w-full rounded-lg" />
    </div>
  );

  const renderActionSkeleton = () => (
    <div className="space-y-4">
      <div className="skeleton h-32 w-full rounded-lg" />
      <div className="skeleton h-4 w-16 rounded-full" />
      <div className="space-y-2">
        <div className="skeleton h-5 w-40" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-3/4" />
      </div>
      <div className="flex gap-2">
        <div className="skeleton h-8 w-20 rounded-md" />
        <div className="skeleton h-8 w-16 rounded-md" />
      </div>
    </div>
  );

  const renderListSkeleton = () => (
    <div className="space-y-4">
      <div className="skeleton h-5 w-32" />
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="skeleton w-8 h-8 rounded-full" />
            <div className="flex-1 space-y-1">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
            <div className="skeleton h-6 w-12 rounded" />
          </div>
        ))}
      </div>
    </div>
  );

  const renderSkeleton = () => {
    switch (variant) {
      case 'metric':
        return renderMetricSkeleton();
      case 'chart':
        return renderChartSkeleton();
      case 'action':
        return renderActionSkeleton();
      case 'list':
        return renderListSkeleton();
      default:
        return renderMetricSkeleton();
    }
  };

  return (
    <Card className={className}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {renderSkeleton()}
      </motion.div>
    </Card>
  );
};

export default SkeletonCard;