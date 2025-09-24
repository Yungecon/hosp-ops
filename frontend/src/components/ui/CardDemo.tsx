import React, { useState } from 'react';
import Card from './Card';
import MetricCard from './MetricCard';
import ChartCard from './ChartCard';
import ActionCard from './ActionCard';
import SkeletonCard from './SkeletonCard';
import Button from './Button';
import { 
  BarChart3, 
  Users, 
  DollarSign, 
  ShoppingCart,
  Star,
  Download,
  Settings,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';

const CardDemo: React.FC = () => {
  const [loading, setLoading] = useState<string | null>(null);
  const [showSkeletons, setShowSkeletons] = useState(false);

  const handleLoadingDemo = (cardId: string) => {
    setLoading(cardId);
    setTimeout(() => setLoading(null), 2000);
  };

  // Mock chart component
  const MockChart = ({ height = 200 }: { height?: number }) => (
    <div 
      className="bg-gradient-to-br from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-lg flex items-center justify-center border-2 border-dashed border-primary-200 dark:border-primary-700"
      style={{ height }}
    >
      <div className="text-center">
        <BarChart3 className="w-12 h-12 text-primary-400 mx-auto mb-2" />
        <p className="text-sm text-text-secondary">Chart Visualization</p>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-12 bg-background min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-text-primary mb-2">Card Component Demo</h1>
            <p className="text-text-secondary">
              Comprehensive showcase of the modern Card component system with all variants and states.
            </p>
          </div>
          
          <Button
            variant={showSkeletons ? 'danger' : 'secondary'}
            leftIcon={showSkeletons ? <Pause /> : <Play />}
            onClick={() => setShowSkeletons(!showSkeletons)}
          >
            {showSkeletons ? 'Hide' : 'Show'} Skeletons
          </Button>
        </div>

        {/* Basic Card Variants */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Basic Card Variants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card variant="default">
              <h3 className="font-semibold text-text-primary mb-2">Default Card</h3>
              <p className="text-text-secondary text-sm">
                Standard card with subtle shadow and border.
              </p>
            </Card>
            
            <Card variant="elevated">
              <h3 className="font-semibold text-text-primary mb-2">Elevated Card</h3>
              <p className="text-text-secondary text-sm">
                Card with prominent shadow for emphasis.
              </p>
            </Card>
            
            <Card variant="outlined">
              <h3 className="font-semibold text-text-primary mb-2">Outlined Card</h3>
              <p className="text-text-secondary text-sm">
                Clean card with border and no shadow.
              </p>
            </Card>
            
            <Card variant="filled">
              <h3 className="font-semibold text-text-primary mb-2">Filled Card</h3>
              <p className="text-text-secondary text-sm">
                Card with gradient background fill.
              </p>
            </Card>
          </div>
        </section>

        {/* Card Sizes */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Card Sizes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card size="sm" variant="elevated">
              <h3 className="font-semibold text-text-primary mb-1">Small</h3>
              <p className="text-text-secondary text-xs">Compact padding</p>
            </Card>
            
            <Card size="md" variant="elevated">
              <h3 className="font-semibold text-text-primary mb-2">Medium</h3>
              <p className="text-text-secondary text-sm">Standard padding</p>
            </Card>
            
            <Card size="lg" variant="elevated">
              <h3 className="font-semibold text-text-primary mb-2">Large</h3>
              <p className="text-text-secondary text-sm">Generous padding for content</p>
            </Card>
            
            <Card size="xl" variant="elevated">
              <h3 className="font-semibold text-text-primary mb-3">Extra Large</h3>
              <p className="text-text-secondary text-sm">Maximum padding for hero content</p>
            </Card>
          </div>
        </section>

        {/* Interactive Cards */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Interactive Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card 
              hover 
              onClick={() => alert('Card clicked!')}
              variant="elevated"
            >
              <h3 className="font-semibold text-text-primary mb-2">Clickable Card</h3>
              <p className="text-text-secondary text-sm mb-4">
                This card has hover effects and click handling.
              </p>
              <div className="text-xs text-primary-600 font-medium">Click me!</div>
            </Card>
            
            <Card 
              loading={loading === 'loading-card'}
              variant="elevated"
            >
              <h3 className="font-semibold text-text-primary mb-2">Loading Card</h3>
              <p className="text-text-secondary text-sm mb-4">
                This card can show loading states.
              </p>
              <Button
                size="sm"
                onClick={() => handleLoadingDemo('loading-card')}
                loading={loading === 'loading-card'}
              >
                Load Data
              </Button>
            </Card>
            
            <Card variant="filled">
              <h3 className="font-semibold text-text-primary mb-2">Gradient Card</h3>
              <p className="text-text-secondary text-sm">
                Beautiful gradient background with enhanced visual appeal.
              </p>
            </Card>
          </div>
        </section>

        {/* Metric Cards */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Metric Cards</h2>
          {showSkeletons ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <SkeletonCard key={i} variant="metric" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Total Revenue"
                value="$45,231"
                subtitle="This month"
                trend={{ direction: 'up', value: '+12%', label: 'vs last month' }}
                icon={<DollarSign />}
                onClick={() => alert('Revenue details')}
              />
              
              <MetricCard
                title="Active Users"
                value="2,345"
                subtitle="Currently online"
                trend={{ direction: 'up', value: '+5%' }}
                icon={<Users />}
              />
              
              <MetricCard
                title="Orders"
                value="1,234"
                subtitle="Today"
                trend={{ direction: 'down', value: '-3%' }}
                icon={<ShoppingCart />}
              />
              
              <MetricCard
                title="Satisfaction"
                value="4.8"
                subtitle="Average rating"
                trend={{ direction: 'neutral', value: '0%' }}
                icon={<Star />}
                loading={loading === 'metric-loading'}
              />
            </div>
          )}
        </section>

        {/* Chart Cards */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Chart Cards</h2>
          {showSkeletons ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SkeletonCard variant="chart" />
              <SkeletonCard variant="chart" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ChartCard
                title="Revenue Trends"
                subtitle="Last 12 months"
                onExport={() => alert('Exporting chart...')}
                onExpand={() => alert('Expanding chart...')}
                loading={loading === 'chart1'}
              >
                <MockChart />
              </ChartCard>
              
              <ChartCard
                title="User Growth"
                subtitle="Daily active users"
                actions={
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" leftIcon={<RefreshCw />}>
                      Refresh
                    </Button>
                    <Button size="sm" variant="secondary">
                      View Details
                    </Button>
                  </div>
                }
              >
                <MockChart />
              </ChartCard>
            </div>
          )}
        </section>

        {/* Action Cards */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Action Cards</h2>
          {showSkeletons ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <SkeletonCard key={i} variant="action" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <ActionCard
                title="Setup POS Integration"
                description="Connect your point-of-sale system to start receiving real-time data and forecasts."
                icon={<BarChart3 />}
                badge={{ text: 'Recommended', variant: 'success' }}
                actions={[
                  { 
                    label: 'Start Setup', 
                    onClick: () => alert('Starting setup...'), 
                    variant: 'primary',
                    leftIcon: <Play />
                  },
                  { 
                    label: 'Learn More', 
                    onClick: () => alert('Opening docs...'), 
                    variant: 'ghost' 
                  }
                ]}
              />
              
              <ActionCard
                title="Vendor Email Monitoring"
                description="Automatically track vendor specials and pricing changes by connecting your email."
                icon={<Settings />}
                badge={{ text: 'Optional', variant: 'info' }}
                actions={[
                  { 
                    label: 'Configure', 
                    onClick: () => handleLoadingDemo('action-config'),
                    loading: loading === 'action-config'
                  }
                ]}
              />
              
              <ActionCard
                title="Export Data"
                description="Download your restaurant data and insights for external analysis or reporting."
                icon={<Download />}
                actions={[
                  { 
                    label: 'Export CSV', 
                    onClick: () => alert('Exporting CSV...'), 
                    variant: 'secondary' 
                  },
                  { 
                    label: 'Export PDF', 
                    onClick: () => alert('Exporting PDF...'), 
                    variant: 'secondary' 
                  }
                ]}
              />
            </div>
          )}
        </section>

        {/* Loading States Demo */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Loading States</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Button
              fullWidth
              onClick={() => handleLoadingDemo('metric-loading')}
              loading={loading === 'metric-loading'}
            >
              Load Metric
            </Button>
            
            <Button
              fullWidth
              variant="secondary"
              onClick={() => handleLoadingDemo('chart1')}
              loading={loading === 'chart1'}
            >
              Load Chart
            </Button>
            
            <Button
              fullWidth
              variant="ghost"
              onClick={() => setShowSkeletons(!showSkeletons)}
            >
              Toggle Skeletons
            </Button>
            
            <Button
              fullWidth
              variant="danger"
              onClick={() => setLoading(null)}
            >
              Clear Loading
            </Button>
          </div>
        </section>

        {/* Complex Layout Example */}
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-text-primary">Complex Layout Example</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <ChartCard
                title="Restaurant Performance Dashboard"
                subtitle="Real-time metrics and trends"
                onExport={() => alert('Exporting dashboard...')}
              >
                <div className="space-y-4">
                  <MockChart height={300} />
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-success-600">↗ 12%</div>
                      <div className="text-sm text-text-secondary">Revenue</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary-600">2.3k</div>
                      <div className="text-sm text-text-secondary">Orders</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-warning-600">4.8</div>
                      <div className="text-sm text-text-secondary">Rating</div>
                    </div>
                  </div>
                </div>
              </ChartCard>
            </div>
            
            <div className="space-y-6">
              <MetricCard
                title="Today's Revenue"
                value="$1,234"
                trend={{ direction: 'up', value: '+8%' }}
                icon={<DollarSign />}
              />
              
              <ActionCard
                title="Quick Actions"
                description="Common tasks and shortcuts"
                actions={[
                  { label: 'View Reports', onClick: () => {}, variant: 'primary' },
                  { label: 'Settings', onClick: () => {}, variant: 'ghost' }
                ]}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default CardDemo;