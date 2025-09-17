# Requirements Document

## Introduction

IOT (Independent Operator Toolkit) is an AI-powered virtual GM/Operations assistant designed specifically for independent restaurant operators at any level. It doesn't just give you data — it tells you what matters today, what's changing tomorrow, and what decisions will keep you profitable. Think of it as the manager who always has your back: surfacing the important stuff, reminding you about risks, and suggesting where to lean in.

IOT evolves through three phases: V1 (MVP) focuses on daily decision support, V2 becomes a full Ops + Finance Co-Pilot, and V3 transforms into a complete restaurant ecosystem platform. The MVP build focuses on core assistant skills that provide immediate value to independent operators.

## Requirements

### Requirement 1: Forecasting and Demand Prediction

**User Story:** As a restaurant operator, I want IOT to predict daily covers and dish performance so that I can optimize inventory, staffing, and menu planning.

#### Acceptance Criteria

1. WHEN the system accesses POS history data THEN it SHALL analyze historical sales patterns to generate cover predictions
2. WHEN generating forecasts THEN the system SHALL predict both total covers expected and identify which dishes will move fastest
3. WHEN analyzing sales data THEN the system SHALL flag potential waste risks with specific recommendations (e.g., "Spinach likely to go bad — prep less")
4. WHEN displaying forecasts THEN the system SHALL provide confidence levels and reasoning for predictions
5. IF historical data is insufficient THEN the system SHALL request additional data sources or provide limited predictions with clear disclaimers

### Requirement 2: Brand Profile Management and Guardrails

**User Story:** As a restaurant operator, I want IOT to maintain my brand identity and operational standards so that all recommendations align with my restaurant's concept and values.

#### Acceptance Criteria

1. WHEN setting up the system THEN the operator SHALL define their restaurant profile including cuisine type, dietary restrictions, sourcing preferences, and price band
2. WHEN FTOT generates any recommendation THEN it SHALL filter suggestions through the established brand profile guardrails
3. WHEN the system suggests menu changes or vendor options THEN it SHALL ensure alignment with the restaurant's concept and standards
4. IF a recommendation conflicts with brand guardrails THEN the system SHALL either modify the suggestion or explain why it's still beneficial
5. WHEN brand profile is updated THEN the system SHALL re-evaluate existing recommendations against new criteria

### Requirement 3: Vendor Communication and Parsing

**User Story:** As a restaurant operator, I want IOT to monitor vendor communications and identify relevant opportunities so that I can take advantage of specials and pricing without missing important updates.

#### Acceptance Criteria

1. WHEN vendor emails are received THEN the system SHALL automatically scan for specials, discounts, and price changes
2. WHEN parsing vendor communications THEN the system SHALL match offerings to the restaurant's current recipes and ingredient needs
3. WHEN relevant vendor specials are identified THEN the system SHALL notify the operator with specific usage recommendations
4. WHEN price changes are detected THEN the system SHALL calculate impact on menu item costs and profitability
5. IF vendor information requires action THEN the system SHALL provide clear next steps and deadlines

### Requirement 4: Proactive Risk Management

**User Story:** As a restaurant operator, I want IOT to identify potential operational risks before they become problems so that I can maintain profitability and avoid waste.

#### Acceptance Criteria

1. WHEN analyzing inventory levels and sales patterns THEN the system SHALL identify ingredients at risk of spoilage
2. WHEN detecting unusual sales patterns THEN the system SHALL alert operators to potential issues or opportunities
3. WHEN vendor pricing changes significantly THEN the system SHALL recommend menu adjustments or alternative suppliers
4. WHEN seasonal trends are detected THEN the system SHALL suggest proactive menu or operational changes
5. IF multiple risk factors align THEN the system SHALL prioritize alerts based on potential financial impact

### Requirement 5: Decision Support and Recommendations

**User Story:** As a restaurant operator, I want IOT to provide clear, actionable recommendations with supporting data so that I can make informed decisions quickly.

#### Acceptance Criteria

1. WHEN providing recommendations THEN the system SHALL include clear reasoning and supporting data
2. WHEN multiple options exist THEN the system SHALL rank recommendations by potential impact and feasibility
3. WHEN displaying insights THEN the system SHALL use plain language that doesn't require technical expertise
4. WHEN recommendations are implemented THEN the system SHALL track outcomes and learn from results
5. IF recommendations are consistently ignored THEN the system SHALL adjust its suggestion patterns and ask for feedback

### Requirement 6: Location Intelligence and Environmental Factors

**User Story:** As a restaurant operator, I want IOT to factor in weather, local events, and holidays when making forecasts and recommendations so that I can prepare for demand fluctuations.

#### Acceptance Criteria

1. WHEN generating forecasts THEN the system SHALL incorporate weather data into cover predictions
2. WHEN local events are scheduled THEN the system SHALL adjust prep and staffing suggestions accordingly
3. WHEN extreme weather conditions are detected THEN the system SHALL provide specific operational recommendations
4. WHEN holidays or special events approach THEN the system SHALL remind operators of opportunities for specials or increased staffing
5. IF weather or events significantly impact expected covers THEN the system SHALL provide clear reasoning and suggested adjustments

### Requirement 7: Daily Briefing Generation

**User Story:** As a restaurant operator, I want to receive a comprehensive daily briefing that summarizes all important information and recommendations so that I can quickly understand what needs attention each day.

#### Acceptance Criteria

1. WHEN generating daily briefings THEN the system SHALL create a one-page digest delivered by email or app
2. WHEN compiling briefing content THEN it SHALL include covers forecast, top movers, order adjustments, vendor specials, prep highlights, weather/event notes, and finance pulse
3. WHEN presenting information THEN the system SHALL use plain language like a GM handing you notes for the day
4. WHEN briefings are delivered THEN they SHALL be available by morning for same-day planning
5. IF critical alerts exist THEN the system SHALL prioritize them prominently in the briefing

### Requirement 8: User Onboarding and Setup Flow

**User Story:** As a new restaurant operator, I want a simple setup process that gets IOT working with my restaurant's data and preferences so that I can start receiving value quickly.

#### Acceptance Criteria

1. WHEN signing up THEN the operator SHALL be guided through uploading sales history data
2. WHEN setting up brand profile THEN the system SHALL capture cuisine type, dietary rules, sourcing preferences, and price band
3. WHEN connecting vendor communications THEN the system SHALL integrate with email to scan for specials and pricing
4. WHEN setup is complete THEN the operator SHALL receive their first daily briefing within 24 hours
5. IF data is insufficient during setup THEN the system SHALL provide clear guidance on what additional information is needed

### Requirement 9: Data Integration and POS Connectivity

**User Story:** As a restaurant operator, I want IOT to seamlessly integrate with my existing POS system so that it has access to accurate, real-time operational data.

#### Acceptance Criteria

1. WHEN connecting to POS systems THEN the system SHALL support common restaurant POS platforms
2. WHEN accessing POS data THEN the system SHALL maintain data security and privacy standards
3. WHEN POS data is unavailable THEN the system SHALL provide alternative data input methods
4. WHEN data inconsistencies are detected THEN the system SHALL flag issues and request clarification
5. IF POS integration fails THEN the system SHALL continue operating with available data and notify the operator of limitations

### Requirement 10: Success Metrics and Feedback Loop

**User Story:** As a restaurant operator, I want IOT to track the effectiveness of its recommendations and learn from my actions so that it becomes more valuable over time.

#### Acceptance Criteria

1. WHEN operators act on recommendations THEN the system SHALL track outcomes and measure impact
2. WHEN briefings are delivered THEN the system SHALL monitor engagement (opens, time spent, actions taken)
3. WHEN recommendations are consistently ignored THEN the system SHALL adjust its suggestion patterns
4. WHEN pilot phase metrics are collected THEN operators SHALL report waste reduction and improved confidence
5. IF success criteria are met THEN operators SHALL use the briefing 4+ days per week and act on at least one recommendation per week
## 
V2 Requirements (Future Phase: Ops + Finance Co-Pilot)

### Requirement 11: Accounting and Finance Integration

**User Story:** As a restaurant operator, I want IOT to handle my accounting workflows and provide financial insights so that I can maintain accurate books and understand my profitability in real-time.

#### Acceptance Criteria

1. WHEN invoices are received THEN the system SHALL automatically parse and categorize expenses
2. WHEN bank feeds are connected THEN the system SHALL reconcile transactions automatically
3. WHEN generating financial reports THEN the system SHALL create weekly/monthly P&L snapshots that are shareable with accountants
4. WHEN cost percentages drift from targets THEN the system SHALL alert operators with specific metrics
5. IF financial anomalies are detected THEN the system SHALL flag them for operator review

### Requirement 12: Menu Costing and Real-Time Margin Management

**User Story:** As a restaurant operator, I want IOT to track my menu item costs in real-time and alert me to margin changes so that I can maintain profitability as ingredient prices fluctuate.

#### Acceptance Criteria

1. WHEN vendor pricing changes THEN the system SHALL update recipe costs dynamically
2. WHEN menu item margins drop below thresholds THEN the system SHALL provide margin alerts with specific percentages
3. WHEN cost increases are detected THEN the system SHALL suggest price adjustments, ingredient swaps, or promotional strategies
4. WHEN calculating costs THEN the system SHALL factor in all ingredients, portions, and current vendor pricing
5. IF margin targets cannot be maintained THEN the system SHALL recommend menu optimization strategies

### Requirement 13: Automated Prep Lists and Line Building

**User Story:** As a restaurant operator, I want IOT to generate prep lists and FOH materials automatically so that my team knows exactly what to prepare and how to serve each dish.

#### Acceptance Criteria

1. WHEN daily forecasts are generated THEN the system SHALL create BOH prep tasks based on expected covers and vendor pricing
2. WHEN prep lists are created THEN they SHALL be optimized for efficiency and waste reduction
3. WHEN generating FOH materials THEN the system SHALL build cheat sheets with ingredients, allergens, and upsell prompts
4. WHEN vendor specials are available THEN the system SHALL link them directly to prep workflows
5. IF prep requirements change during the day THEN the system SHALL update lists and notify relevant staff

## V3 Requirements (Future Phase: Full Restaurant Ecosystem)

### Requirement 14: FOH Voice Assistant Integration

**User Story:** As a server, I want to ask IOT questions about menu items and get instant, accurate answers so that I can provide excellent customer service and increase sales.

#### Acceptance Criteria

1. WHEN servers ask about ingredients THEN the system SHALL provide instant, chef-approved answers
2. WHEN upselling opportunities exist THEN the system SHALL suggest complementary items and pairings
3. WHEN allergen questions arise THEN the system SHALL provide accurate, up-to-date allergen information
4. WHEN new menu items are added THEN the system SHALL automatically update FOH knowledge base
5. IF voice recognition fails THEN the system SHALL provide alternative input methods

### Requirement 15: Guest Loyalty and Preference Management

**User Story:** As a restaurant operator, I want IOT to track guest preferences and dining history so that my staff can provide personalized service that builds loyalty.

#### Acceptance Criteria

1. WHEN guests opt-in THEN the system SHALL track preferences, allergies, and dining patterns
2. WHEN regular customers arrive THEN the system SHALL notify FOH staff of their preferences and history
3. WHEN personalization opportunities exist THEN the system SHALL suggest customized recommendations
4. WHEN guest data is collected THEN it SHALL be stored securely with proper privacy controls
5. IF guests request data removal THEN the system SHALL comply with privacy regulations

### Requirement 16: Vendor Marketplace and Direct Ordering

**User Story:** As a restaurant operator, I want to order directly from vendors through IOT and access exclusive deals so that I can streamline purchasing and reduce costs.

#### Acceptance Criteria

1. WHEN placing orders THEN operators SHALL be able to order directly through the FTOT interface
2. WHEN vendor partnerships exist THEN the system SHALL highlight exclusive specials and deals
3. WHEN orders are placed THEN the system SHALL track delivery schedules and integrate with inventory
4. WHEN vendor pricing changes THEN the system SHALL automatically update marketplace pricing
5. IF ordering issues occur THEN the system SHALL provide vendor contact information and support

### Requirement 17: Dynamic Marketing Engine

**User Story:** As a restaurant operator, I want IOT to generate marketing content and campaigns automatically so that I can promote my restaurant effectively without spending time on content creation.

#### Acceptance Criteria

1. WHEN local events are detected THEN the system SHALL suggest relevant promotional campaigns
2. WHEN social media content is needed THEN the system SHALL generate posts tied to specials, events, or trending dishes
3. WHEN email campaigns are created THEN they SHALL be personalized based on guest preferences and dining history
4. WHEN marketing performance is measured THEN the system SHALL track engagement and ROI
5. IF marketing content needs approval THEN the system SHALL route it through designated operators before publishing