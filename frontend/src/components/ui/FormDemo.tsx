import React, { useState } from 'react';
import Form from './Form';
import Input from './Input';
import Textarea from './Textarea';
import Select from './Select';
import Checkbox from './Checkbox';
import RadioGroup from './RadioGroup';
import Button from './Button';
import Card from './Card';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  CreditCard,
  Lock,
  Search,
  Calendar,
  Globe
} from 'lucide-react';

const FormDemo: React.FC = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    bio: '',
    country: '',
    city: '',
    company: '',
    role: '',
    newsletter: false,
    notifications: false,
    terms: false,
    plan: 'basic',
    theme: 'light',
  });

  const [formState, setFormState] = useState({
    loading: false,
    submitted: false,
    errors: {} as Record<string, string>,
  });

  const countryOptions = [
    { value: 'us', label: 'United States', icon: <Globe /> },
    { value: 'ca', label: 'Canada', icon: <Globe /> },
    { value: 'uk', label: 'United Kingdom', icon: <Globe /> },
    { value: 'de', label: 'Germany', icon: <Globe /> },
    { value: 'fr', label: 'France', icon: <Globe /> },
  ];

  const roleOptions = [
    { value: 'developer', label: 'Developer', description: 'Software development role' },
    { value: 'designer', label: 'Designer', description: 'UI/UX design role' },
    { value: 'manager', label: 'Manager', description: 'Project management role' },
    { value: 'other', label: 'Other', description: 'Other professional role' },
  ];

  const planOptions = [
    { value: 'basic', label: 'Basic Plan', description: 'Free tier with basic features' },
    { value: 'pro', label: 'Pro Plan', description: 'Advanced features for professionals' },
    { value: 'enterprise', label: 'Enterprise', description: 'Full feature set for teams' },
  ];

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear error when user starts typing
    if (formState.errors[field]) {
      setFormState(prev => ({
        ...prev,
        errors: { ...prev.errors, [field]: '' }
      }));
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      errors.lastName = 'Last name is required';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.country) {
      errors.country = 'Please select a country';
    }

    if (!formData.terms) {
      errors.terms = 'You must accept the terms and conditions';
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors = validateForm();
    
    if (Object.keys(errors).length > 0) {
      setFormState(prev => ({ ...prev, errors }));
      return;
    }

    setFormState(prev => ({ ...prev, loading: true, errors: {} }));

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    setFormState(prev => ({ 
      ...prev, 
      loading: false, 
      submitted: true 
    }));
  };

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      bio: '',
      country: '',
      city: '',
      company: '',
      role: '',
      newsletter: false,
      notifications: false,
      terms: false,
      plan: 'basic',
      theme: 'light',
    });
    setFormState({
      loading: false,
      submitted: false,
      errors: {},
    });
  };

  if (formState.submitted) {
    return (
      <div className="p-8 bg-background min-h-screen">
        <div className="max-w-2xl mx-auto">
          <Card className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">
              Form Submitted Successfully!
            </h2>
            <p className="text-text-secondary mb-6">
              Thank you for filling out the form. We'll get back to you soon.
            </p>
            <Button onClick={resetForm}>
              Fill Out Another Form
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-12 bg-background min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-text-primary mb-2">Form Components Demo</h1>
          <p className="text-text-secondary">
            Comprehensive showcase of modern form components with validation, states, and interactions.
          </p>
        </div>

        {/* Main Registration Form */}
        <Card size="lg">
          <Form
            title="Create Your Account"
            description="Join our platform and start building amazing things together."
            onSubmit={handleSubmit}
            loading={formState.loading}
          >
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">Personal Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="Enter your first name"
                  value={formData.firstName}
                  onChange={(e) => handleInputChange('firstName', e.target.value)}
                  leftIcon={<User />}
                  state={formState.errors.firstName ? 'error' : 'default'}
                  errorText={formState.errors.firstName}
                  fullWidth
                />
                
                <Input
                  label="Last Name"
                  placeholder="Enter your last name"
                  value={formData.lastName}
                  onChange={(e) => handleInputChange('lastName', e.target.value)}
                  leftIcon={<User />}
                  state={formState.errors.lastName ? 'error' : 'default'}
                  errorText={formState.errors.lastName}
                  fullWidth
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  leftIcon={<Mail />}
                  state={formState.errors.email ? 'error' : formData.email && /\S+@\S+\.\S+/.test(formData.email) ? 'success' : 'default'}
                  errorText={formState.errors.email}
                  successText={formData.email && /\S+@\S+\.\S+/.test(formData.email) ? 'Valid email address' : undefined}
                  fullWidth
                />
                
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  leftIcon={<Phone />}
                  helperText="Optional - for account recovery"
                  fullWidth
                />
              </div>
            </div>

            {/* Security */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">Security</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  leftIcon={<Lock />}
                  showPasswordToggle
                  state={formState.errors.password ? 'error' : 'default'}
                  errorText={formState.errors.password}
                  helperText="Must be at least 8 characters"
                  fullWidth
                />
                
                <Input
                  label="Confirm Password"
                  type="password"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  leftIcon={<Lock />}
                  showPasswordToggle
                  state={formState.errors.confirmPassword ? 'error' : formData.confirmPassword && formData.password === formData.confirmPassword ? 'success' : 'default'}
                  errorText={formState.errors.confirmPassword}
                  successText={formData.confirmPassword && formData.password === formData.confirmPassword ? 'Passwords match' : undefined}
                  fullWidth
                />
              </div>
            </div>

            {/* Bio */}
            <Textarea
              label="Bio"
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              rows={4}
              maxLength={500}
              showCharCount
              helperText="Optional - share a bit about your background"
              fullWidth
            />

            {/* Location & Company */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">Location & Company</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Country"
                  placeholder="Select your country"
                  options={countryOptions}
                  value={formData.country}
                  onChange={(value) => handleInputChange('country', value)}
                  state={formState.errors.country ? 'error' : 'default'}
                  errorText={formState.errors.country}
                  searchable
                  fullWidth
                />
                
                <Input
                  label="City"
                  placeholder="Enter your city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  leftIcon={<MapPin />}
                  fullWidth
                />
              </div>

              <Input
                label="Company"
                placeholder="Enter your company name"
                value={formData.company}
                onChange={(e) => handleInputChange('company', e.target.value)}
                leftIcon={<Building />}
                helperText="Optional - your current workplace"
                fullWidth
              />
            </div>

            {/* Role Selection */}
            <RadioGroup
              name="role"
              label="What's your role?"
              options={roleOptions}
              value={formData.role}
              onChange={(value) => handleInputChange('role', value)}
              helperText="This helps us customize your experience"
            />

            {/* Plan Selection */}
            <RadioGroup
              name="plan"
              label="Choose your plan"
              options={planOptions}
              value={formData.plan}
              onChange={(value) => handleInputChange('plan', value)}
              orientation="horizontal"
            />

            {/* Preferences */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">Preferences</h3>
              
              <div className="space-y-3">
                <Checkbox
                  label="Email Newsletter"
                  description="Receive updates about new features and tips"
                  checked={formData.newsletter}
                  onChange={(checked) => handleInputChange('newsletter', checked)}
                />
                
                <Checkbox
                  label="Push Notifications"
                  description="Get notified about important account activities"
                  checked={formData.notifications}
                  onChange={(checked) => handleInputChange('notifications', checked)}
                />
                
                <Checkbox
                  label="Terms and Conditions"
                  description="I agree to the terms of service and privacy policy"
                  checked={formData.terms}
                  onChange={(checked) => handleInputChange('terms', checked)}
                  state={formState.errors.terms ? 'error' : 'default'}
                />
                {formState.errors.terms && (
                  <p className="text-xs text-danger-600 mt-1">{formState.errors.terms}</p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                loading={formState.loading}
                loadingText="Creating Account..."
                leftIcon={<CreditCard />}
                size="lg"
              >
                Create Account
              </Button>
              
              <Button
                type="button"
                variant="ghost"
                onClick={resetForm}
                disabled={formState.loading}
                size="lg"
              >
                Reset Form
              </Button>
            </div>
          </Form>
        </Card>

        {/* Component Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Variants */}
          <Card>
            <h3 className="text-xl font-semibold text-text-primary mb-4">Input Variants</h3>
            <div className="space-y-4">
              <Input
                variant="default"
                label="Default Input"
                placeholder="Default variant"
                leftIcon={<Search />}
              />
              
              <Input
                variant="filled"
                label="Filled Input"
                placeholder="Filled variant"
                leftIcon={<User />}
              />
              
              <Input
                variant="outlined"
                label="Outlined Input"
                placeholder="Outlined variant"
                leftIcon={<Mail />}
              />
              
              <Input
                label="Loading Input"
                placeholder="Loading state"
                loading
                leftIcon={<Calendar />}
              />
            </div>
          </Card>

          {/* Input States */}
          <Card>
            <h3 className="text-xl font-semibold text-text-primary mb-4">Input States</h3>
            <div className="space-y-4">
              <Input
                label="Default State"
                placeholder="Normal input"
                helperText="This is helper text"
              />
              
              <Input
                label="Error State"
                placeholder="Invalid input"
                state="error"
                errorText="This field has an error"
              />
              
              <Input
                label="Success State"
                placeholder="Valid input"
                state="success"
                successText="This field is valid"
              />
              
              <Input
                label="Disabled State"
                placeholder="Disabled input"
                disabled
                helperText="This field is disabled"
              />
            </div>
          </Card>
        </div>

        {/* Form Data Preview */}
        <Card>
          <h3 className="text-xl font-semibold text-text-primary mb-4">Form Data Preview</h3>
          <pre className="bg-neutral-100 dark:bg-neutral-800 p-4 rounded-md text-sm overflow-auto">
            {JSON.stringify(formData, null, 2)}
          </pre>
        </Card>
      </div>
    </div>
  );
};

export default FormDemo;