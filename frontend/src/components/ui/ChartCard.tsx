import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Download, Maximize2 } from 'lucide-react';
import Card from './Card';
import IconButton from './IconButton';

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  loading?: boolean;
  actions?: React.ReactNode;
  onExport?: () => void;
  onExpand?: () => void;
  className?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  children,
  loading = false,
  actions,
  onExport,
  onExpand,
  className = '',
}) => {
  const [showActions, setShowActions] = useState(false);

  return (
    <Card
      loading={loading}
      className={className}
      variant="elevated"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-text-primary mb-1">
            {title}
          </h3>
          {subtitle && (
            <p className="text-sm text-text-secondary">
              {subtitle}
            </p>
          )}
        </div>

        {/* Actions */}
        <motion.div
          className="flex items-center gap-1"
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: showActions ? 1 : 0, x: showActions ? 0 : 10 }}
          transition={{ duration: 0.2 }}
        >
          {onExport && (
            <IconButton
              icon={<Download />}
              aria-label="Export chart"
              size="sm"
              variant="ghost"
              onClick={onExport}
            />
          )}
          
          {onExpand && (
            <IconButton
              icon={<Maximize2 />}
              aria-label="Expand chart"
              size="sm"
              variant="ghost"
              onClick={onExpand}
            />
          )}
          
          {actions && (
            <IconButton
              icon={<MoreHorizontal />}
              aria-label="More actions"
              size="sm"
              variant="ghost"
            />
          )}
        </motion.div>
      </div>

      {/* Chart Content */}
      <motion.div
        className="relative"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        {children}
      </motion.div>

      {/* Custom actions */}
      {actions && (
        <div className="mt-4 pt-4 border-t border-border-subtle">
          {actions}
        </div>
      )}
    </Card>
  );
};

export default ChartCard;