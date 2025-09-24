import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '../../../contexts/ThemeContext';
import Input from '../Input';
import Textarea from '../Textarea';
import Select from '../Select';
import Checkbox from '../Checkbox';
import Radio from '../Radio';
import RadioGroup from '../RadioGroup';
import Form from '../Form';
import { User, Mail } from 'lucide-react';

// Wrapper component for tests that need ThemeProvider
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>{children}</ThemeProvider>
);

describe('Form Components', () => {
  describe('Input', () => {
    it('renders with label and placeholder', () => {
      render(
        <TestWrapper>
          <Input label="Email" placeholder="Enter your email" />
        </TestWrapper>
      );
      
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
    });

    it('shows error state correctly', () => {
      render(
        <TestWrapper>
          <Input 
            label="Email" 
            state="error" 
            errorText="Invalid email address" 
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('border-danger-500');
    });

    it('shows success state correctly', () => {
      render(
        <TestWrapper>
          <Input 
            label="Email" 
            state="success" 
            successText="Email is valid" 
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Email is valid')).toBeInTheDocument();
    });

    it('handles password toggle', () => {
      render(
        <TestWrapper>
          <Input 
            type="password" 
            showPasswordToggle 
            placeholder="Password"
          />
        </TestWrapper>
      );
      
      const input = screen.getByPlaceholderText('Password') as HTMLInputElement;
      const toggleButton = screen.getByLabelText('Show password');
      
      expect(input.type).toBe('password');
      
      fireEvent.click(toggleButton);
      expect(input.type).toBe('text');
      
      fireEvent.click(toggleButton);
      expect(input.type).toBe('password');
    });

    it('renders with icons', () => {
      render(
        <TestWrapper>
          <Input 
            leftIcon={<User data-testid="user-icon" />}
            rightIcon={<Mail data-testid="mail-icon" />}
            placeholder="Username"
          />
        </TestWrapper>
      );
      
      expect(screen.getByTestId('user-icon')).toBeInTheDocument();
      expect(screen.getByTestId('mail-icon')).toBeInTheDocument();
    });
  });

  describe('Textarea', () => {
    it('renders with label and shows character count', () => {
      render(
        <TestWrapper>
          <Textarea 
            label="Description" 
            maxLength={100}
            showCharCount
            placeholder="Enter description"
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByText('0/100')).toBeInTheDocument();
    });

    it('updates character count on input', () => {
      render(
        <TestWrapper>
          <Textarea 
            maxLength={100}
            showCharCount
            placeholder="Type here"
          />
        </TestWrapper>
      );
      
      const textarea = screen.getByPlaceholderText('Type here');
      fireEvent.change(textarea, { target: { value: 'Hello world' } });
      
      expect(screen.getByText('11/100')).toBeInTheDocument();
    });
  });

  describe('Select', () => {
    const options = [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
      { value: 'option3', label: 'Option 3' },
    ];

    it('renders with options and handles selection', async () => {
      const handleChange = jest.fn();
      
      render(
        <TestWrapper>
          <Select 
            options={options}
            placeholder="Select an option"
            onChange={handleChange}
          />
        </TestWrapper>
      );
      
      const select = screen.getByText('Select an option');
      fireEvent.click(select);
      
      await waitFor(() => {
        expect(screen.getByText('Option 1')).toBeInTheDocument();
      });
      
      fireEvent.click(screen.getByText('Option 1'));
      expect(handleChange).toHaveBeenCalledWith('option1');
    });

    it('supports searchable functionality', async () => {
      render(
        <TestWrapper>
          <Select 
            options={options}
            searchable
            placeholder="Select an option"
          />
        </TestWrapper>
      );
      
      const select = screen.getByText('Select an option');
      fireEvent.click(select);
      
      await waitFor(() => {
        const searchInput = screen.getByPlaceholderText('Search options...');
        expect(searchInput).toBeInTheDocument();
        
        fireEvent.change(searchInput, { target: { value: 'Option 2' } });
        expect(screen.getByText('Option 2')).toBeInTheDocument();
        expect(screen.queryByText('Option 1')).not.toBeInTheDocument();
      });
    });
  });

  describe('Checkbox', () => {
    it('renders with label and handles changes', () => {
      const handleChange = jest.fn();
      
      render(
        <TestWrapper>
          <Checkbox 
            label="Accept terms"
            description="I agree to the terms and conditions"
            onChange={handleChange}
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Accept terms')).toBeInTheDocument();
      expect(screen.getByText('I agree to the terms and conditions')).toBeInTheDocument();
      
      const checkbox = screen.getByRole('checkbox');
      fireEvent.click(checkbox);
      
      expect(handleChange).toHaveBeenCalledWith(true);
    });

    it('supports indeterminate state', () => {
      render(
        <TestWrapper>
          <Checkbox 
            label="Select all"
            indeterminate
          />
        </TestWrapper>
      );
      
      // Indeterminate state should show minus icon
      expect(screen.getByText('Select all')).toBeInTheDocument();
    });
  });

  describe('Radio', () => {
    it('renders with label and handles selection', () => {
      const handleChange = jest.fn();
      
      render(
        <TestWrapper>
          <Radio 
            value="option1"
            label="Option 1"
            description="This is option 1"
            onChange={handleChange}
            name="test-radio"
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Option 1')).toBeInTheDocument();
      expect(screen.getByText('This is option 1')).toBeInTheDocument();
      
      const radio = screen.getByRole('radio');
      fireEvent.click(radio);
      
      expect(handleChange).toHaveBeenCalledWith('option1');
    });
  });

  describe('RadioGroup', () => {
    const radioOptions = [
      { value: 'small', label: 'Small', description: 'Small size option' },
      { value: 'medium', label: 'Medium', description: 'Medium size option' },
      { value: 'large', label: 'Large', description: 'Large size option' },
    ];

    it('renders group with options and handles selection', () => {
      const handleChange = jest.fn();
      
      render(
        <TestWrapper>
          <RadioGroup 
            name="size"
            label="Choose size"
            options={radioOptions}
            value="medium"
            onChange={handleChange}
          />
        </TestWrapper>
      );
      
      expect(screen.getByText('Choose size')).toBeInTheDocument();
      expect(screen.getByText('Small')).toBeInTheDocument();
      expect(screen.getByText('Medium')).toBeInTheDocument();
      expect(screen.getByText('Large')).toBeInTheDocument();
      
      const smallRadio = screen.getByDisplayValue('small');
      fireEvent.click(smallRadio);
      
      expect(handleChange).toHaveBeenCalledWith('small');
    });

    it('supports horizontal orientation', () => {
      render(
        <TestWrapper>
          <RadioGroup 
            name="size"
            options={radioOptions}
            orientation="horizontal"
          />
        </TestWrapper>
      );
      
      // Should render horizontally (this is more of a visual test)
      expect(screen.getByText('Small')).toBeInTheDocument();
    });
  });

  describe('Form', () => {
    it('renders with title and description', () => {
      render(
        <TestWrapper>
          <Form 
            title="Contact Form"
            description="Please fill out the form below"
          >
            <Input label="Name" />
            <Input label="Email" type="email" />
          </Form>
        </TestWrapper>
      );
      
      expect(screen.getByText('Contact Form')).toBeInTheDocument();
      expect(screen.getByText('Please fill out the form below')).toBeInTheDocument();
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('handles form submission', () => {
      const handleSubmit = jest.fn((e) => e.preventDefault());
      
      render(
        <TestWrapper>
          <Form onSubmit={handleSubmit}>
            <Input label="Name" />
            <button type="submit">Submit</button>
          </Form>
        </TestWrapper>
      );
      
      const submitButton = screen.getByText('Submit');
      fireEvent.click(submitButton);
      
      expect(handleSubmit).toHaveBeenCalled();
    });

    it('shows loading state', () => {
      render(
        <TestWrapper>
          <Form loading>
            <Input label="Name" />
          </Form>
        </TestWrapper>
      );
      
      // Form should be disabled when loading
      const form = screen.getByRole('form');
      expect(form.querySelector('.opacity-60')).toBeInTheDocument();
    });
  });
});