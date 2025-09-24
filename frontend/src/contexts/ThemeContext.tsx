import React, { createContext, useContext, useEffect, useState } from 'react';
import { ThemeConfig, ThemeMode, defaultTheme } from '../styles/tokens';

interface ThemeContextType {
  theme: ThemeConfig;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeConfig>(() => {
    // Check for saved theme preference or default to system preference
    const savedTheme = typeof window !== 'undefined' ? localStorage.getItem('iot-theme') : null;
    if (savedTheme) {
      try {
        return JSON.parse(savedTheme);
      } catch {
        // If parsing fails, fall back to default
      }
    }
    
    // Check system preference (with fallback for test environment)
    let prefersDark = false;
    try {
      if (typeof window !== 'undefined' && window.matchMedia) {
        prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }
    } catch (error) {
      // Fallback for test environment
      prefersDark = false;
    }
    return {
      ...defaultTheme,
      mode: prefersDark ? 'dark' : 'light',
    };
  });

  const isDark = theme.mode === 'dark';

  const setThemeMode = (mode: ThemeMode) => {
    const newTheme = { ...theme, mode };
    setTheme(newTheme);
  };

  const toggleTheme = () => {
    setThemeMode(isDark ? 'light' : 'dark');
  };

  // Apply theme to document
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const root = document.documentElement;
    
    // Set theme attribute for CSS
    root.setAttribute('data-theme', theme.mode);
    
    // Add/remove dark class for Tailwind
    if (theme.mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Save theme preference
    localStorage.setItem('iot-theme', JSON.stringify(theme));
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    
    let mediaQuery: MediaQueryList | null = null;
    
    try {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      
      const handleChange = (e: MediaQueryListEvent) => {
        // Only update if user hasn't manually set a preference
        const savedTheme = localStorage.getItem('iot-theme');
        if (!savedTheme) {
          setThemeMode(e.matches ? 'dark' : 'light');
        }
      };

      if (mediaQuery && mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleChange);
        return () => {
          if (mediaQuery && mediaQuery.removeEventListener) {
            mediaQuery.removeEventListener('change', handleChange);
          }
        };
      }
    } catch (error) {
      // Ignore errors in test environment
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const value: ThemeContextType = {
    theme,
    toggleTheme,
    setThemeMode,
    isDark,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};