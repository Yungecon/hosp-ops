import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const OnboardingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  const steps = [
    {
      id: 1,
      title: 'Upload Sales History',
      description: 'Help IOT understand your restaurant by uploading your POS data or sales history.',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
      ),
    },
    {
      id: 2,
      title: 'Connect Vendor Email',
      description: 'Monitor vendor communications automatically to catch specials and price changes.',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: 3,
      title: 'Customize Your Brand Profile',
      description: 'Fine-tune your restaurant profile to get more personalized recommendations.',
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
        </svg>
      ),
    },
  ];

  const handleStepComplete = (stepId: number) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
    }
    
    // Move to next step if not the last one
    if (stepId < steps.length) {
      setCurrentStep(stepId + 1);
    }
  };

  const handleSkipToEnd = () => {
    navigate('/dashboard');
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Upload Your Sales History
              </h3>
              <p className="text-gray-600 mb-6">
                Upload your POS data or sales history to help IOT understand your restaurant's patterns and generate accurate forecasts.
              </p>
            </div>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="mt-4">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">
                    Drop files here or click to upload
                  </span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept=".csv,.xlsx,.json" />
                </label>
                <p className="mt-1 text-xs text-gray-500">
                  CSV, Excel, or JSON files up to 10MB
                </p>
              </div>
            </div>
            
            <div className="flex justify-between">
              <button
                onClick={() => handleStepComplete(1)}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Skip for now
              </button>
              <button
                onClick={() => handleStepComplete(1)}
                className="btn-primary"
              >
                Continue
              </button>
            </div>
          </div>
        );
        
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Connect Your Vendor Email
              </h3>
              <p className="text-gray-600 mb-6">
                Connect your email account to automatically monitor vendor communications for specials, discounts, and price changes.
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center mb-4">
                <svg className="h-8 w-8 text-gray-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div>
                  <h4 className="text-sm font-medium text-gray-900">Email Integration</h4>
                  <p className="text-sm text-gray-600">Securely connect your business email</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285f4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34a853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#fbbc05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#ea4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Connect Gmail
                </button>
                
                <button className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <svg className="w-5 h-5 mr-2" fill="#0078d4" viewBox="0 0 24 24">
                    <path d="M7.462 0L12 4.538L16.538 0H24L12 12L0 0z"/>
                    <path d="M0 0v24l12-12z"/>
                    <path d="M24 0v24L12 12z"/>
                  </svg>
                  Connect Outlook
                </button>
              </div>
            </div>
            
            <div className="flex justify-between">
              <button
                onClick={() => handleStepComplete(2)}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Skip for now
              </button>
              <button
                onClick={() => handleStepComplete(2)}
                className="btn-primary"
              >
                Continue
              </button>
            </div>
          </div>
        );
        
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Customize Your Brand Profile
              </h3>
              <p className="text-gray-600 mb-6">
                Fine-tune your restaurant profile to get more personalized recommendations that align with your brand.
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <h4 className="text-sm font-medium text-gray-900 mb-4">Current Profile</h4>
              
              {user?.restaurant?.brandProfile ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-600">Restaurant: </span>
                    <span className="text-sm font-medium text-gray-900">{user.restaurant.name}</span>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Location: </span>
                    <span className="text-sm font-medium text-gray-900">
                      {user.restaurant.city}, {user.restaurant.state}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  Your basic profile is set up. You can add more details like cuisine types, dietary accommodations, and price ranges to get better recommendations.
                </p>
              )}
            </div>
            
            <div className="flex justify-between">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Complete later
              </button>
              <button
                onClick={() => {
                  handleStepComplete(3);
                  navigate('/dashboard');
                }}
                className="btn-primary"
              >
                Complete Setup
              </button>
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
          <svg className="h-8 w-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Welcome to IOT!
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Let's get your restaurant set up in just a few steps
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-4 mb-8">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                completedSteps.includes(step.id)
                  ? 'bg-green-600 text-white'
                  : step.id === currentStep
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {completedSteps.includes(step.id) ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  step.id
                )}
              </div>
              {index < steps.length - 1 && (
                <div className={`w-8 h-0.5 ${
                  completedSteps.includes(step.id) ? 'bg-green-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {renderStepContent()}
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={handleSkipToEnd}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Skip setup and go to dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;