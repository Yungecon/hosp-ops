import React from 'react';
import { motion } from 'framer-motion';
import { Settings, LogOut, Play, Mail, BarChart3 } from 'lucide-react';
import { Button, IconButton, ButtonGroup } from '../components/ui';
import { useTheme } from '../contexts/ThemeContext';
import { pageVariants, staggerContainerVariants, staggerItemVariants } from '../utils/animations';
import ForecastCard from '../components/ForecastCard';
import POSIntegrationCard from '../components/POSIntegrationCard';
import VendorOffersCard from '../components/VendorOffersCard';
import QuickActions from '../components/QuickActions';
import SystemStatus from '../components/SystemStatus';

// Mock user data for demo purposes
const mockUser = {
  firstName: 'Aaron',
  lastName: 'Demo',
  email: 'aaron@boujparty.com',
  restaurant: {
    name: 'Aaron\'s Test Restaurant',
    address: '123 Demo Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102'
  }
};

const DashboardPage: React.FC = () => {
  const user = mockUser;
  const { toggleTheme, isDark } = useTheme();
  
  const logout = () => {
    // Mock logout function - could redirect or show message
    console.log('Logout clicked');
  };

  return (
    <motion.div 
      className="min-h-screen bg-background"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Navigation */}
      <motion.nav 
        className="bg-surface shadow-md border-b border-border-subtle backdrop-blur-sm"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <motion.div 
                  className="h-10 w-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <BarChart3 className="h-6 w-6 text-white" />
                </motion.div>
                <span className="ml-3 text-2xl font-bold text-gradient">IOT</span>
              </div>
              
              <div className="hidden md:ml-8 md:flex md:space-x-1">
                <Button variant="ghost" size="sm" className="text-primary-600 bg-primary-50">
                  Dashboard
                </Button>
                <Button variant="ghost" size="sm">
                  Forecasts
                </Button>
                <Button variant="ghost" size="sm">
                  Vendor Offers
                </Button>
                <Button variant="ghost" size="sm">
                  Settings
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-sm text-text-secondary">
                Welcome, <span className="font-medium text-text-primary">{user?.firstName}</span>!
              </div>
              
              <ButtonGroup spacing="sm">
                <IconButton 
                  icon={isDark ? '🌞' : '🌙'} 
                  aria-label="Toggle theme"
                  variant="ghost"
                  onClick={toggleTheme}
                />
                <IconButton 
                  icon={<Settings />} 
                  aria-label="Settings"
                  variant="ghost"
                />
                <IconButton 
                  icon={<LogOut />} 
                  aria-label="Sign out"
                  variant="ghost"
                  onClick={logout}
                />
              </ButtonGroup>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        <motion.div 
          className="px-4 py-6 sm:px-0"
          variants={staggerContainerVariants}
          initial="initial"
          animate="animate"
        >
          {/* Welcome section */}
          <motion.div 
            className="card-elevated mb-8 overflow-hidden"
            variants={staggerItemVariants}
          >
            <div className="px-6 py-8 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <motion.h1 
                    className="text-4xl font-bold text-text-primary mb-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    Welcome to IOT, <span className="text-gradient">{user?.firstName}</span>! 🎉
                  </motion.h1>
                  <motion.p 
                    className="text-lg text-text-secondary mb-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    Your AI-powered restaurant operations assistant is ready to help you optimize your daily operations.
                  </motion.p>
                  
                  {user?.restaurant && (
                    <motion.div 
                      className="bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-xl p-6 border border-primary-200 dark:border-primary-800"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 }}
                    >
                      <h3 className="text-xl font-semibold text-text-primary mb-2">
                        {user.restaurant.name}
                      </h3>
                      <p className="text-text-secondary">
                        {user.restaurant.address}, {user.restaurant.city}, {user.restaurant.state} {user.restaurant.zipCode}
                      </p>
                    </motion.div>
                  )}
                </div>
                
                <motion.div 
                  className="mt-6 lg:mt-0 lg:ml-8"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <ButtonGroup orientation="vertical" spacing="md">
                    <Button leftIcon={<Play />} size="lg">
                      Start Setup
                    </Button>
                    <Button variant="secondary" leftIcon={<Mail />}>
                      View Briefing
                    </Button>
                  </ButtonGroup>
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Dashboard cards */}
          <motion.div 
            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mb-8"
            variants={staggerItemVariants}
          >
            <ForecastCard />
            <VendorOffersCard />
            <POSIntegrationCard />
          </motion.div>

          {/* Quick Actions */}
          <motion.div className="mb-8" variants={staggerItemVariants}>
            <QuickActions />
          </motion.div>

          {/* System Status and Getting Started */}
          <motion.div 
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
            variants={staggerItemVariants}
          >
            <SystemStatus />
            
            <div className="card-elevated">
              <div className="px-6 py-8 sm:p-8">
                <h3 className="text-2xl font-semibold text-text-primary mb-6">
                  Getting Started with IOT
                </h3>
                
                <div className="space-y-6">
                  <motion.div 
                    className="flex items-start"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                  >
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-gradient-primary text-white font-semibold shadow-lg">
                        1
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-medium text-text-primary">Connect Your POS System</h4>
                      <p className="text-text-secondary mt-1">
                        Upload your sales history or connect your POS system to start getting forecasts.
                      </p>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="flex items-start"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 }}
                  >
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-700 text-text-secondary font-semibold">
                        2
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-medium text-text-primary">Set Up Vendor Email Monitoring</h4>
                      <p className="text-text-secondary mt-1">
                        Connect your email to automatically track vendor specials and pricing changes.
                      </p>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    className="flex items-start"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 }}
                  >
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center h-8 w-8 rounded-full bg-neutral-200 dark:bg-neutral-700 text-text-secondary font-semibold">
                        3
                      </div>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-medium text-text-primary">Receive Your First Daily Briefing</h4>
                      <p className="text-text-secondary mt-1">
                        Get personalized recommendations and forecasts delivered to your inbox every morning.
                      </p>
                    </div>
                  </motion.div>
                </div>
                
                <motion.div 
                  className="mt-8"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <Button leftIcon={<Play />} size="lg" fullWidth>
                    Start Setup Process
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </motion.div>
  );
};

export default DashboardPage;