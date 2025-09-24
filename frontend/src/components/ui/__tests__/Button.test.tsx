import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '../../../contexts/ThemeContext';
import Button from '../Button';
import { Settings, ChevronRight } from 'lucide-react';

// Wrapper component for tests that need ThemeProvider
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('Button Component', () => {
  it('renders with default props', () => {
    render(
      <TestWrapper>
        <Button>Click me</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('bg-gradient-to-r', 'from-primary-500', 'to-primary-600');
  });

  it('renders different variants correctly', () => {
    const { rerender } = render(
      <TestWrapper>
        <Button variant="secondary">Secondary</Button>
      </TestWrapper>
    );
    
    let button = screen.getByRole('button');
    expect(button).toHaveClass('bg-surface', 'border-border');

    rerender(
      <TestWrapper>
        <Button variant="danger">Danger</Button>
      </TestWrapper>
    );
    
    button = screen.getByRole('button');
    expect(button).toHaveClass('from-danger-500', 'to-danger-600');

    rerender(
      <TestWrapper>
        <Button variant="ghost">Ghost</Button>
      </TestWrapper>
    );
    
    button = screen.getByRole('button');
    expect(button).toHaveClass('bg-transparent');
  });

  it('renders different sizes correctly', () => {
    const { rerender } = render(
      <TestWrapper>
        <Button size="sm">Small</Button>
      </TestWrapper>
    );
    
    let button = screen.getByRole('button');
    expect(button).toHaveClass('px-3', 'py-1.5', 'text-sm');

    rerender(
      <TestWrapper>
        <Button size="lg">Large</Button>
      </TestWrapper>
    );
    
    button = screen.getByRole('button');
    expect(button).toHaveClass('px-6', 'py-3', 'text-lg');
  });

  it('handles loading state correctly', () => {
    render(
      <TestWrapper>
        <Button loading loadingText="Processing...">Submit</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(screen.getByText('Processing...')).toBeInTheDocument();
    
    // Original content should be hidden
    const originalContent = screen.getByText('Submit');
    expect(originalContent.parentElement).toHaveClass('opacity-0');
  });

  it('renders with icons correctly', () => {
    render(
      <TestWrapper>
        <Button 
          leftIcon={<Settings data-testid="left-icon" />}
          rightIcon={<ChevronRight data-testid="right-icon" />}
        >
          Settings
        </Button>
      </TestWrapper>
    );
    
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('handles fullWidth prop correctly', () => {
    render(
      <TestWrapper>
        <Button fullWidth>Full Width</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('w-full');
  });

  it('handles disabled state correctly', () => {
    const handleClick = jest.fn();
    
    render(
      <TestWrapper>
        <Button disabled onClick={handleClick}>Disabled</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button).toHaveClass('disabled:opacity-50', 'disabled:cursor-not-allowed');
    
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('handles click events correctly', () => {
    const handleClick = jest.fn();
    
    render(
      <TestWrapper>
        <Button onClick={handleClick}>Click me</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('applies custom className correctly', () => {
    render(
      <TestWrapper>
        <Button className="custom-class">Custom</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLButtonElement>();
    
    render(
      <TestWrapper>
        <Button ref={ref}>Ref test</Button>
      </TestWrapper>
    );
    
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('shows loading spinner when loading without loadingText', () => {
    render(
      <TestWrapper>
        <Button loading>Loading</Button>
      </TestWrapper>
    );
    
    // Should show spinner but not loading text
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    
    // Original content should be hidden
    const originalContent = screen.getByText('Loading');
    expect(originalContent.parentElement).toHaveClass('opacity-0');
  });

  it('maintains accessibility attributes', () => {
    render(
      <TestWrapper>
        <Button aria-describedby="help-text" type="submit">
          Submit Form
        </Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-describedby', 'help-text');
    expect(button).toHaveAttribute('type', 'submit');
  });

  it('handles keyboard interactions correctly', () => {
    const handleClick = jest.fn();
    
    render(
      <TestWrapper>
        <Button onClick={handleClick}>Keyboard test</Button>
      </TestWrapper>
    );
    
    const button = screen.getByRole('button');
    
    // Test Enter key
    fireEvent.keyDown(button, { key: 'Enter', code: 'Enter' });
    
    // Test Space key
    fireEvent.keyDown(button, { key: ' ', code: 'Space' });
    
    // Button should be focusable
    button.focus();
    expect(button).toHaveFocus();
  });
});