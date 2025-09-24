import { logger } from '../utils/logger';

export interface EmailCredentials {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  password: string;
  protocol: 'imap' | 'pop3';
}

export interface EmailMessage {
  id: string;
  from: string;
  to: string;
  subject: string;
  body: string;
  htmlBody?: string;
  receivedAt: Date;
  attachments?: EmailAttachment[];
}

export interface EmailAttachment {
  filename: string;
  contentType: string;
  size: number;
  content: Buffer;
}

export interface EmailFilter {
  fromDomains?: string[];
  subjectKeywords?: string[];
  bodyKeywords?: string[];
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export class EmailIntegrationService {
  private credentials: EmailCredentials;

  constructor(credentials: EmailCredentials) {
    this.credentials = credentials;
  }

  /**
   * Connect to email server and fetch messages
   */
  async fetchMessages(filter?: EmailFilter, limit: number = 50): Promise<EmailMessage[]> {
    try {
      logger.info(`Fetching emails from ${this.credentials.host} using ${this.credentials.protocol}`);

      // In a real implementation, this would use libraries like:
      // - node-imap for IMAP connections
      // - node-poplib for POP3 connections
      // For now, we'll simulate the email fetching

      const mockEmails = this.generateMockEmails();
      
      // Apply filters
      let filteredEmails = mockEmails;
      
      if (filter) {
        filteredEmails = this.applyFilters(mockEmails, filter);
      }

      return filteredEmails.slice(0, limit);
    } catch (error) {
      logger.error('Error fetching emails:', error);
      throw new Error(`Failed to fetch emails: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Test email connection
   */
  async testConnection(): Promise<boolean> {
    try {
      logger.info(`Testing connection to ${this.credentials.host}`);
      
      // In a real implementation, this would attempt to connect to the email server
      // For now, we'll simulate a successful connection
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      logger.info('Email connection test successful');
      return true;
    } catch (error) {
      logger.error('Email connection test failed:', error);
      return false;
    }
  }

  /**
   * Apply filters to email messages
   */
  private applyFilters(emails: EmailMessage[], filter: EmailFilter): EmailMessage[] {
    return emails.filter(email => {
      // Filter by sender domains
      if (filter.fromDomains && filter.fromDomains.length > 0) {
        const emailDomain = email.from.split('@')[1]?.toLowerCase();
        if (!emailDomain || !filter.fromDomains.some(domain => 
          emailDomain.includes(domain.toLowerCase())
        )) {
          return false;
        }
      }

      // Filter by subject keywords
      if (filter.subjectKeywords && filter.subjectKeywords.length > 0) {
        const subjectLower = email.subject.toLowerCase();
        if (!filter.subjectKeywords.some(keyword => 
          subjectLower.includes(keyword.toLowerCase())
        )) {
          return false;
        }
      }

      // Filter by body keywords
      if (filter.bodyKeywords && filter.bodyKeywords.length > 0) {
        const bodyLower = email.body.toLowerCase();
        if (!filter.bodyKeywords.some(keyword => 
          bodyLower.includes(keyword.toLowerCase())
        )) {
          return false;
        }
      }

      // Filter by date range
      if (filter.dateRange) {
        if (email.receivedAt < filter.dateRange.start || 
            email.receivedAt > filter.dateRange.end) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Generate mock emails for testing and development
   */
  private generateMockEmails(): EmailMessage[] {
    const mockEmails: EmailMessage[] = [
      {
        id: 'email_1',
        from: 'sales@syscofood.com',
        to: 'restaurant@example.com',
        subject: 'Weekly Specials - Fresh Produce & Meat Deals',
        body: `Dear Valued Customer,

This week we have amazing deals on fresh ingredients:

PRODUCE SPECIALS:
- Organic Spinach: $2.99/lb (reg $4.50) - Save 33%!
- Roma Tomatoes: $1.89/lb (reg $2.75) - Limited time
- Fresh Basil: $3.25/bunch (reg $4.00)

MEAT & SEAFOOD:
- Ground Beef 80/20: $4.99/lb (reg $6.25) - This week only
- Chicken Breast: $3.49/lb (reg $4.99) - Premium quality
- Atlantic Salmon: $8.99/lb (reg $12.50) - Fresh daily

DAIRY SPECIALS:
- Whole Milk: $2.89/gal (reg $3.49)
- Aged Cheddar: $5.99/lb (reg $7.50)

Order by Friday for Monday delivery. Minimum order $150.

Best regards,
Sysco Sales Team`,
        receivedAt: new Date('2023-06-12T09:30:00Z'),
      },
      {
        id: 'email_2',
        from: 'orders@usfoodservice.com',
        to: 'restaurant@example.com',
        subject: 'URGENT: Price Increase Notice - Effective June 15th',
        body: `Important Price Update Notice

Due to supply chain challenges, the following items will have price increases effective June 15th, 2023:

AFFECTED ITEMS:
- Canola Oil (35lb): $45.99 → $52.99 (+15.2%)
- All-Purpose Flour (50lb): $18.50 → $21.75 (+17.6%)
- Sugar (50lb): $28.99 → $33.50 (+15.5%)
- Chicken Wings (40lb): $89.99 → $105.99 (+17.8%)

We recommend stocking up before the price increase takes effect.

Contact your sales rep for bulk pricing options.

US Foods Service Team`,
        receivedAt: new Date('2023-06-10T14:15:00Z'),
      },
      {
        id: 'email_3',
        from: 'promotions@performancefoodgroup.com',
        to: 'restaurant@example.com',
        subject: 'Summer Menu Boost - New Product Showcase',
        body: `Summer Menu Innovation Event

Discover new products perfect for your summer menu:

NEW ARRIVALS:
- Artisan Burger Buns: $24.99/case (24 count) - Premium quality
- Craft Beer Batter Mix: $15.99/case - Perfect for fish & chips
- Gourmet Ice Cream Sandwiches: $45.99/case (48 count)
- Seasonal Fruit Salsas: $8.99/jar - Mango, Pineapple, Peach

SUMMER BEVERAGE PROGRAM:
- Premium Lemonades: $12.99/case (12 bottles)
- Iced Tea Concentrates: $18.99/case - Various flavors
- Smoothie Base Mixes: $22.99/case

Limited time pricing through July 31st.

Schedule a tasting with your rep today!

Performance Food Group`,
        receivedAt: new Date('2023-06-08T11:45:00Z'),
      },
      {
        id: 'email_4',
        from: 'support@restaurantdepot.com',
        to: 'restaurant@example.com',
        subject: 'Flash Sale Alert: 48-Hour Protein Deals',
        body: `⚡ FLASH SALE ALERT ⚡

48-HOUR PROTEIN BLOWOUT!
Valid: June 12-13 ONLY

INCREDIBLE DEALS:
- Ribeye Steaks (Choice): $11.99/lb (reg $16.99) - 29% OFF!
- Pork Tenderloin: $4.99/lb (reg $7.50) - 33% OFF!
- Jumbo Shrimp (16/20): $12.99/lb (reg $18.99) - 32% OFF!
- Duck Breast: $8.99/lb (reg $13.50) - 33% OFF!

⏰ HURRY - Limited quantities available!
🚚 Free delivery on orders over $200

Use code: PROTEIN48 at checkout

Restaurant Depot Team`,
        receivedAt: new Date('2023-06-12T06:00:00Z'),
      },
    ];

    return mockEmails;
  }

  /**
   * Mark emails as processed to avoid reprocessing
   */
  async markAsProcessed(emailIds: string[]): Promise<void> {
    try {
      logger.info(`Marking ${emailIds.length} emails as processed`);
      
      // In a real implementation, this would:
      // 1. Move emails to a processed folder
      // 2. Add flags to prevent reprocessing
      // 3. Update database records
      
      // For now, we'll just log the action
      logger.info('Emails marked as processed successfully');
    } catch (error) {
      logger.error('Error marking emails as processed:', error);
      throw error;
    }
  }

  /**
   * Get unprocessed emails (emails that haven't been parsed yet)
   */
  async getUnprocessedEmails(filter?: EmailFilter): Promise<EmailMessage[]> {
    try {
      // In a real implementation, this would query for emails that haven't been processed
      // For now, we'll return all emails from the mock data
      const allEmails = await this.fetchMessages(filter);
      
      // Simulate some emails being already processed
      return allEmails.filter((_, index) => index < 2); // Return first 2 as unprocessed
    } catch (error) {
      logger.error('Error fetching unprocessed emails:', error);
      throw error;
    }
  }
}

/**
 * Factory function to create email integration service
 */
export function createEmailIntegrationService(credentials: EmailCredentials): EmailIntegrationService {
  return new EmailIntegrationService(credentials);
}

/**
 * Validate email credentials format
 */
export function validateEmailCredentials(credentials: EmailCredentials): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!credentials.host || credentials.host.trim().length === 0) {
    errors.push('Host is required');
  }

  if (!credentials.port || credentials.port < 1 || credentials.port > 65535) {
    errors.push('Port must be between 1 and 65535');
  }

  if (!credentials.username || credentials.username.trim().length === 0) {
    errors.push('Username is required');
  }

  if (!credentials.password || credentials.password.trim().length === 0) {
    errors.push('Password is required');
  }

  if (!['imap', 'pop3'].includes(credentials.protocol)) {
    errors.push('Protocol must be either imap or pop3');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}