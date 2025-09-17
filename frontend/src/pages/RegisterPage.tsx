import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Restaurant info
    restaurantName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    
    // User info
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    
    // Brand profile (optional)
    cuisineTypes: [] as string[],
    dietaryRestrictions: [] as string[],
    priceRangeMin: '',
    priceRangeMax: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  const cuisineOptions = [
    'American', 'Italian', 'Mexican', 'Chinese', 'Japanese', 'Thai', 'Indian',
    'Mediterranean', 'French', 'Greek', 'Korean', 'Vietnamese', 'Other'
  ];

  const dietaryOptions = [
    'vegetarian-friendly', 'vegan-friendly', 'gluten-free-options', 
    'keto-friendly', 'halal', 'kosher'
  ];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleCheckboxChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: prev[name as keyof typeof prev].includes(value)
        ? (prev[name as keyof typeof prev] as string[]).filter(item => item !== value)
        : [...(prev[name as keyof typeof prev] as string[]), value]
    }));
  };

  const validateStep1 = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.restaurantName) newErrors.restaurantName = 'Restaurant name is required';
    if (!formData.address) newErrors.address = 'Address is required';
    if (!formData.city) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'State is required';
    if (!formData.zipCode) newErrors.zipCode = 'ZIP code is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.firstName) newErrors.firstName = 'First name is required';
    if (!formData.lastName) newErrors.lastName = 'Last name is required';
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one lowercase letter, one uppercase letter, and one number';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    try {
      const registrationData = {
        restaurant: {
          name: formData.restaurantName,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
        },
        user: {
          email: formData.email,
          password: formData.password,
          firstName: formData.firstName,
          lastName: formData.lastName,
        },
        brandProfile: {
          cuisineTypes: formData.cuisineTypes,
          dietaryRestrictions: formData.dietaryRestrictions,
          priceRangeMin: formData.priceRangeMin ? parseFloat(formData.priceRangeMin) : undefined,
          priceRangeMax: formData.priceRangeMax ? parseFloat(formData.priceRangeMax) : undefined,
          priceRangeCurrency: 'USD',
        },
      };

      await register(registrationData);
    } catch (error: any) {
      setErrors({ general: error.message });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Restaurant Information</h3>
      
      <div>
        <label htmlFor="restaurantName" className="block text-sm font-medium text-gray-700">
          Restaurant Name *
        </label>
        <input
          id="restaurantName"
          name="restaurantName"
          type="text"
          className={`input-field ${errors.restaurantName ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Enter your restaurant name"
          value={formData.restaurantName}
          onChange={handleChange}
        />
        {errors.restaurantName && <p className="form-error">{errors.restaurantName}</p>}
      </div>

      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700">
          Address *
        </label>
        <input
          id="address"
          name="address"
          type="text"
          className={`input-field ${errors.address ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Street address"
          value={formData.address}
          onChange={handleChange}
        />
        {errors.address && <p className="form-error">{errors.address}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700">
            City *
          </label>
          <input
            id="city"
            name="city"
            type="text"
            className={`input-field ${errors.city ? 'border-red-300 focus:ring-red-500' : ''}`}
            placeholder="City"
            value={formData.city}
            onChange={handleChange}
          />
          {errors.city && <p className="form-error">{errors.city}</p>}
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700">
            State *
          </label>
          <input
            id="state"
            name="state"
            type="text"
            className={`input-field ${errors.state ? 'border-red-300 focus:ring-red-500' : ''}`}
            placeholder="State"
            value={formData.state}
            onChange={handleChange}
          />
          {errors.state && <p className="form-error">{errors.state}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700">
          ZIP Code *
        </label>
        <input
          id="zipCode"
          name="zipCode"
          type="text"
          className={`input-field ${errors.zipCode ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="ZIP Code"
          value={formData.zipCode}
          onChange={handleChange}
        />
        {errors.zipCode && <p className="form-error">{errors.zipCode}</p>}
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Your Information</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
            First Name *
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className={`input-field ${errors.firstName ? 'border-red-300 focus:ring-red-500' : ''}`}
            placeholder="First name"
            value={formData.firstName}
            onChange={handleChange}
          />
          {errors.firstName && <p className="form-error">{errors.firstName}</p>}
        </div>

        <div>
          <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
            Last Name *
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className={`input-field ${errors.lastName ? 'border-red-300 focus:ring-red-500' : ''}`}
            placeholder="Last name"
            value={formData.lastName}
            onChange={handleChange}
          />
          {errors.lastName && <p className="form-error">{errors.lastName}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
          Email Address *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className={`input-field ${errors.email ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && <p className="form-error">{errors.email}</p>}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
          Password *
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className={`input-field ${errors.password ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
        />
        {errors.password && <p className="form-error">{errors.password}</p>}
      </div>

      <div>
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
          Confirm Password *
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          className={`input-field ${errors.confirmPassword ? 'border-red-300 focus:ring-red-500' : ''}`}
          placeholder="Confirm your password"
          value={formData.confirmPassword}
          onChange={handleChange}
        />
        {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Brand Profile (Optional)</h3>
      <p className="text-sm text-gray-600">Help us customize IOT for your restaurant's unique style and needs.</p>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Cuisine Types
        </label>
        <div className="grid grid-cols-2 gap-2">
          {cuisineOptions.map(cuisine => (
            <label key={cuisine} className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                checked={formData.cuisineTypes.includes(cuisine)}
                onChange={() => handleCheckboxChange('cuisineTypes', cuisine)}
              />
              <span className="ml-2 text-sm text-gray-700">{cuisine}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Dietary Accommodations
        </label>
        <div className="grid grid-cols-1 gap-2">
          {dietaryOptions.map(dietary => (
            <label key={dietary} className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                checked={formData.dietaryRestrictions.includes(dietary)}
                onChange={() => handleCheckboxChange('dietaryRestrictions', dietary)}
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">
                {dietary.replace('-', ' ')}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Price Range (USD)
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <input
              name="priceRangeMin"
              type="number"
              step="0.01"
              className="input-field"
              placeholder="Min price"
              value={formData.priceRangeMin}
              onChange={handleChange}
            />
          </div>
          <div>
            <input
              name="priceRangeMax"
              type="number"
              step="0.01"
              className="input-field"
              placeholder="Max price"
              value={formData.priceRangeMax}
              onChange={handleChange}
            />
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
            <svg className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Join IOT
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Set up your AI-powered restaurant operations assistant
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-4">
          {[1, 2, 3].map(step => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {step}
              </div>
              {step < 3 && (
                <div className={`w-8 h-0.5 ${
                  step < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {errors.general}
            </div>
          )}
          
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}

          <div className="flex justify-between">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handleBack}
                className="btn-secondary"
              >
                Back
              </button>
            )}
            
            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn-primary ml-auto"
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className={`btn-primary ml-auto ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Account'
                )}
              </button>
            )}
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;