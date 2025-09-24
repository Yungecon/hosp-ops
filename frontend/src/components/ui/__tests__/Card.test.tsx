import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '../../../contexts/ThemeContext';
import Card from '../Card';
import MetricCard from '../MetricCard';
import ChartCard from '../ChartCard';
import ActionCard from '../ActionCard';
import SkeletonCard from '../SkeletonCard';
import { BarChart3, TrendingUp } from 'lucide-react';

// Wrapper component for tests that need ThemeProvider
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('Card Components', () => {
  describe('Card', () => {
    it('renders with default props', () => {
      render(
        <TestWrapper>
          <Card>Test content</Card>
        </TestWrapper>
      );
      
      const card = screen.getByText('Test content');
      expect(card.parentElement).toHaveClass('bg-surface', 'rounded-md', 'border');
    });

    it('renders different variants correctly', () => {
      const { rerender } = render(
        <TestWrapper>
          <Card variant="elevated">Elevated</Card>
        </TestWrapper>
      );
      
      let card = screen.getByText('Elevated').parentElement;
      expect(card).toHaveClass('shadow-lg');

      rerender(
        <TestWrapper>
          <Card variant="outlined">Outlined</Card>
        </TestWrapper>
      );
      
      card = screen.getByText('Outlined').parentElement;
      expect(card).toHaveClass('shadow-none');
    });

    it('handles hover state correctly', () => {
      const handleClick = jest.fn();
      
      render(
        <TestWrapper>
          <Card hover onClick={handleClick}>Hoverable card</Card>
        </TestWrapper>
      );
      
      const card = screen.getByText('Hoverable card').parentElement;
      expect(card).toHaveClass('cursor-pointer');
      
      fireEvent.click(card!);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('shows loading state correctly', () => {
      render(
        <TestWrapper>
          <Card loading>Loading content</Card>
        </TestWrapper>
      );
      
      const content = screen.getByText('Loading content');
      expect(content.parentElement).toHaveClass('opacity-50');
    });
  });

  describe('MetricCard', () => {
    it('renders metric data correctly', () => {
      render(
        <TestWrapper>
          <MetricCard
            title="Revenue"
            value="$12,345"
            subtitle="This month"
            trend={{ direction: 'up', value: '+12%' }}
            icon={<BarChart3 />}
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('REVENUE')).toBeInTheDocument();
      expect(screen.getByText('$12,345')).toBeInTheDocument();
      expect(screen.getByText('This month')).toBeInTheDocument();
      expect(screen.getByText('+12%')).toBeInTheDocument();
    });

    it('handles different trend directions', () => {
      const { rerender } = render(
        <TestWrapper>
          <MetricCard
            title="Sales"
            value="100"
            trend={{ direction: 'up', value: '+5%' }}
          />
        </TestWrapper>
      );
      
      let trendElement = screen.getByText('+5%').parentElement;
      expect(trendElement).toHaveClass('text-success-600');

      rerender(
        <TestWrapper>
          <MetricCard
            title="Sales"
            value="100"
            trend={{ direction: 'down', value: '-3%' }}
          />
        </TestWrapper>
      );
      
      trendElement = screen.getByText('-3%').parentElement;
      expect(trendElement).toHaveClass('text-danger-600');
    });

    it('handles click events', () => {
      const handleClick = jest.fn();
      
      render(
        <TestWrapper>
          <MetricCard
            title="Clickable"
            value="123"
            onClick={handleClick}
          />
        </TestWrapper>
      );
      
      const card = screen.getByText('123').closest('.bg-surface');
      fireEvent.click(card!);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('ChartCard', () => {
    it('renders chart with title and content', () => {
      render(
        <TestWrapper>
          <ChartCard title="Sales Chart" subtitle="Last 30 days">
            <div>Chart content</div>
          </ChartCard>
        </TestWrapper>
      );
      
      expect(screen.getByText('Sales Chart')).toBeInTheDocument();
      expect(screen.getByText('Last 30 days')).toBeInTheDocument();
      expect(screen.getByText('Chart content')).toBeInTheDocument();
    });

    it('shows action buttons on hover', () => {
      const handleExport = jest.fn();
      const handleExpand = jest.fn();
      
      render(
        <TestWrapper>
          <ChartCard
            title="Interactive Chart"
            onExport={handleExport}
            onExpand={handleExpand}
          >
            <div>Chart</div>
          </ChartCard>
        </TestWrapper>
      );
      
      const exportButton = screen.getByLabelText('Export chart');
      const expandButton = screen.getByLabelText('Expand chart');
      
      fireEvent.click(exportButton);
      fireEvent.click(expandButton);
      
      expect(handleExport).toHaveBeenCalledTimes(1);
      expect(handleExpand).toHaveBeenCalledTimes(1);
    });
  });

  describe('ActionCard', () => {
    it('renders with title, description, and actions', () => {
      const actions = [
        { label: 'Primary Action', onClick: jest.fn(), variant: 'primary' as const },
        { label: 'Secondary Action', onClick: jest.fn(), variant: 'secondary' as const },
      ];
      
      render(
        <TestWrapper>
          <ActionCard
            title="Action Card"
            description="This is a description"
            actions={actions}
            badge={{ text: 'New', variant: 'success' }}
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Action Card')).toBeInTheDocument();
      expect(screen.getByText('This is a description')).toBeInTheDocument();
      expect(screen.getByText('Primary Action')).toBeInTheDocument();
      expect(screen.getByText('Secondary Action')).toBeInTheDocument();
      expect(screen.getByText('New')).toBeInTheDocument();
    });

    it('handles action button clicks', () => {
      const primaryAction = jest.fn();
      const secondaryAction = jest.fn();
      
      const actions = [
        { label: 'Primary', onClick: primaryAction },
        { label: 'Secondary', onClick: secondaryAction },
      ];
      
      render(
        <TestWrapper>
          <ActionCard title="Test" actions={actions} />
        </TestWrapper>
      );
      
      fireEvent.click(screen.getByText('Primary'));
      fireEvent.click(screen.getByText('Secondary'));
      
      expect(primaryAction).toHaveBeenCalledTimes(1);
      expect(secondaryAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('SkeletonCard', () => {
    it('renders different skeleton variants', () => {
      const { rerender } = render(
        <TestWrapper>
          <SkeletonCard variant="metric" />
        </TestWrapper>
      );
      
      expect(document.querySelector('.skeleton')).toBeInTheDocument();

      rerender(
        <TestWrapper>
          <SkeletonCard variant="chart" />
        </TestWrapper>
      );
      
      expect(document.querySelector('.skeleton')).toBeInTheDocument();

      rerender(
        <TestWrapper>
          <SkeletonCard variant="action" />
        </TestWrapper>
      );
      
      expect(document.querySelector('.skeleton')).toBeInTheDocument();
    });
  });
});