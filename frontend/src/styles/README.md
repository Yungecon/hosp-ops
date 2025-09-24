# IOT Design System

This directory contains the complete design system for the IOT (Independent Operator Toolkit) application, providing a modern, professional, and cohesive visual experience.

## Overview

The design system combines the clean professionalism of Toast POS with the modern financial interface appeal of Robinhood, creating an engaging and trustworthy experience for restaurant operators.

## Files Structure

```
src/styles/
├── tokens.ts          # Design tokens and theme configuration
├── variables.css      # CSS custom properties for theming
├── README.md         # This documentation file
└── components/       # Component-specific styles (future)
```

## Design Tokens

### Color Palette

#### Primary Colors (Modern Blue Gradient)
- Used for primary actions, links, and brand elements
- Range: `primary-50` to `primary-900`
- Main color: `primary-500` (#3b82f6)

#### Success Colors (Vibrant Green)
- Used for positive states, success messages, and growth indicators
- Range: `success-50` to `success-900`
- Main color: `success-500` (#10b981)

#### Warning Colors (Warm Amber)
- Used for warnings, alerts, and attention-grabbing elements
- Range: `warning-50` to `warning-900`
- Main color: `warning-500` (#f59e0b)

#### Danger Colors (Clean Red)
- Used for errors, destructive actions, and critical alerts
- Range: `danger-50` to `danger-900`
- Main color: `danger-500` (#ef4444)

#### Accent Colors (Purple)
- Used for special features, highlights, and secondary branding
- Range: `accent-50` to `accent-900`
- Main color: `accent-500` (#8b5cf6)

#### Neutral Colors (Sophisticated Grays)
- Used for text, backgrounds, borders, and subtle elements
- Range: `neutral-50` to `neutral-900`
- Light background: `neutral-50` (#f8fafc)
- Dark background: `neutral-900` (#0f172a)

### Typography

#### Font Families
- **Primary**: Inter - Modern, clean, and highly readable
- **Monospace**: JetBrains Mono - For code and numerical data

#### Font Sizes
- `xs`: 0.75rem (12px)
- `sm`: 0.875rem (14px)
- `base`: 1rem (16px) - Default body text
- `lg`: 1.125rem (18px)
- `xl`: 1.25rem (20px)
- `2xl`: 1.5rem (24px)
- `3xl`: 1.875rem (30px)
- `4xl`: 2.25rem (36px)
- `5xl`: 3rem (48px)
- `6xl`: 3.75rem (60px)

#### Font Weights
- `normal`: 400 - Regular text
- `medium`: 500 - Slightly emphasized text
- `semibold`: 600 - Headings and important text
- `bold`: 700 - Strong emphasis

### Spacing System

Based on a 4px grid system for consistent spacing:
- `1`: 4px
- `2`: 8px
- `3`: 12px
- `4`: 16px
- `5`: 20px
- `6`: 24px
- `8`: 32px
- `10`: 40px
- `12`: 48px
- `16`: 64px
- `20`: 80px
- `24`: 96px
- `32`: 128px

### Border Radius

- `none`: 0px
- `sm`: 4px
- `base`: 8px - Default for most elements
- `md`: 12px - Cards and containers
- `lg`: 16px
- `xl`: 20px
- `2xl`: 24px
- `full`: 9999px - Circular elements

### Shadows

Carefully crafted shadows for depth and hierarchy:
- `sm`: Subtle shadow for small elements
- `base`: Default shadow for cards and buttons
- `md`: Medium shadow for elevated elements
- `lg`: Large shadow for modals and overlays
- `xl`: Extra large shadow for prominent elements
- `2xl`: Maximum shadow for hero elements
- `inner`: Inset shadow for pressed states

## Theme System

### Light Mode (Default)
- Background: `neutral-50`
- Surface: `white`
- Text: `neutral-900`
- Borders: `neutral-200`

### Dark Mode
- Background: `neutral-900`
- Surface: `neutral-800`
- Text: `neutral-50`
- Borders: `neutral-700`

### Theme Switching
The theme system uses CSS custom properties and data attributes for smooth transitions between light and dark modes.

## Component Classes

### Buttons
- `.btn`: Base button styles
- `.btn-primary`: Primary action button with gradient
- `.btn-secondary`: Secondary button with border
- `.btn-ghost`: Transparent button for subtle actions
- `.btn-danger`: Destructive action button
- Size variants: `.btn-sm`, `.btn-md`, `.btn-lg`

### Inputs
- `.input`: Base input field styles
- `.input-error`: Error state styling
- `.input-success`: Success state styling

### Cards
- `.card`: Base card component
- `.card-hover`: Interactive card with hover effects
- `.card-elevated`: Card with prominent shadow

### Utilities
- `.text-gradient`: Gradient text effect
- `.bg-gradient-*`: Background gradient utilities
- `.animate-*`: Animation utilities
- `.skeleton`: Loading skeleton styles
- `.loading-spinner`: Spinner animation

## Animation System

### Durations
- `fast`: 150ms - Quick interactions
- `base`: 200ms - Default transitions
- `slow`: 300ms - Deliberate animations
- `slower`: 500ms - Emphasis animations

### Easing Functions
- `ease`: Default easing for most transitions
- `ease-in`: Accelerating animations
- `ease-out`: Decelerating animations
- `ease-in-out`: Smooth start and end

### Animation Classes
- `.animate-fade-in`: Fade in animation
- `.animate-slide-up`: Slide up from bottom
- `.animate-slide-down`: Slide down from top
- `.animate-scale-in`: Scale in from center

## Usage Guidelines

### Color Usage
1. Use primary colors for main actions and navigation
2. Use success colors for positive feedback and growth metrics
3. Use warning colors sparingly for important alerts
4. Use danger colors only for destructive actions and errors
5. Use neutral colors for text, backgrounds, and subtle elements
6. Use accent colors for special features and highlights

### Typography Hierarchy
1. Use consistent font sizes for similar content types
2. Maintain proper contrast ratios (4.5:1 minimum)
3. Use font weights to establish visual hierarchy
4. Keep line lengths between 45-75 characters for readability

### Spacing Consistency
1. Use the 4px grid system for all spacing
2. Maintain consistent padding within similar components
3. Use larger spacing to separate distinct sections
4. Ensure touch targets are at least 44px for mobile

### Animation Best Practices
1. Keep animations subtle and purposeful
2. Use consistent durations across similar interactions
3. Respect user preferences for reduced motion
4. Ensure animations enhance rather than distract from content

## Accessibility

### Color Contrast
- All color combinations meet WCAG 2.1 AA standards
- Text contrast ratios are at least 4.5:1
- Interactive elements have sufficient contrast in all states

### Focus Management
- All interactive elements have visible focus indicators
- Focus order follows logical tab sequence
- Skip links are provided for keyboard navigation

### Motion Sensitivity
- Respects `prefers-reduced-motion` user preference
- Provides alternatives to motion-based interactions
- Animations can be disabled without losing functionality

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Progressive enhancement ensures graceful degradation in older browsers.