import { VendorEmailParser } from '../services/vendor-email-parser';
import { EmailMessage } from '../services/email-integration';

describe('VendorEmailParser', () => {
  let parser: VendorEmailParser;

  beforeEach(() => {
    parser = new VendorEmailParser();
  });

  describe('parseVendorEmail', () => {
    it('should parse Sysco email with produce specials', async () => {
      const email: EmailMessage = {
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

Order by Friday for Monday delivery. Minimum order $150.

Best regards,
Sysco Sales Team`,
        receivedAt: new Date('2023-06-12T09:30:00Z'),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      expect(result.offers).toHaveLength(1);
      
      const offer = result.offers[0];
      expect(offer.vendorId).toBe('sysco');
      expect(offer.vendorName).toBe('Sysco');
      expect(offer.specialType).toBe('discount');
      expect(offer.items.length).toBeGreaterThan(0);
      
      // Check specific items
      const spinach = offer.items.find(item => item.name.includes('Spinach'));
      expect(spinach).toBeDefined();
      expect(spinach?.price).toBe(2.99);
      expect(spinach?.originalPrice).toBe(4.50);
      expect(spinach?.unit).toBe('lb');
      expect(spinach?.discount).toBe(34); // Math.round(((4.50 - 2.99) / 4.50) * 100) = 34
      expect(spinach?.category).toBe('produce');
    });

    it('should parse price increase notification', async () => {
      const email: EmailMessage = {
        id: 'email_2',
        from: 'orders@usfoodservice.com',
        to: 'restaurant@example.com',
        subject: 'URGENT: Price Increase Notice - Effective June 15th',
        body: `Important Price Update Notice

Due to supply chain challenges, the following items will have price increases effective June 15th, 2023:

AFFECTED ITEMS:
- Canola Oil (35lb): $52.99/case (was $45.99) - Price increase
- All-Purpose Flour (50lb): $21.75/bag (was $18.50) - Price increase  
- Sugar (50lb): $33.50/bag (was $28.99) - Price increase

We recommend stocking up before the price increase takes effect.

Contact your sales rep for bulk pricing options.`,
        receivedAt: new Date('2023-06-10T14:15:00Z'),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      expect(result.offers).toHaveLength(1);
      
      const offer = result.offers[0];
      expect(offer.vendorId).toBe('usfoods');
      expect(offer.vendorName).toBe('US Foods');
      expect(offer.specialType).toBe('price_change');
      
      // Check price increase items
      const oil = offer.items.find(item => item.name.includes('Canola Oil'));
      expect(oil).toBeDefined();
      expect(oil?.price).toBe(52.99);
      expect(oil?.unit).toBe('case');
    });

    it('should parse flash sale email', async () => {
      const email: EmailMessage = {
        id: 'email_3',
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

⏰ HURRY - Limited quantities available!
🚚 Free delivery on orders over $200

Use code: PROTEIN48 at checkout`,
        receivedAt: new Date('2023-06-12T06:00:00Z'),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      expect(result.offers).toHaveLength(1);
      
      const offer = result.offers[0];
      expect(offer.vendorId).toBe('rdepot');
      expect(offer.specialType).toBe('discount');
      expect(offer.terms).toContain('PROTEIN48');
      
      // Check meat items
      const ribeye = offer.items.find(item => item.name.includes('Ribeye'));
      expect(ribeye).toBeDefined();
      expect(ribeye?.category).toBe('meat');
      expect(ribeye?.discount).toBe(29);
    });

    it('should handle unknown vendor', async () => {
      const email: EmailMessage = {
        id: 'email_4',
        from: 'sales@unknownvendor.com',
        to: 'restaurant@example.com',
        subject: 'Weekly Deals',
        body: 'Fresh Lettuce: $1.99/lb\nTomatoes: $2.49/lb',
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      const offer = result.offers[0];
      expect(offer.vendorId).toBe('unknownvendor');
      expect(offer.vendorName).toBe('Unknownvendor');
    });

    it('should handle email with no items', async () => {
      const email: EmailMessage = {
        id: 'email_5',
        from: 'info@vendor.com',
        to: 'restaurant@example.com',
        subject: 'Company Newsletter',
        body: 'Thank you for being a valued customer. We appreciate your business.',
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(false);
      expect(result.offers).toHaveLength(0);
      expect(result.errors).toContain('No items found in email');
      expect(result.confidence).toBe(0);
    });

    it('should extract valid until dates', async () => {
      const email: EmailMessage = {
        id: 'email_6',
        from: 'sales@vendor.com',
        to: 'restaurant@example.com',
        subject: 'Limited Time Offer',
        body: `Special pricing valid until June 30th, 2023.
        
Fresh Salmon: $8.99/lb (reg $12.50)
Offer expires June 30th.`,
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      const offer = result.offers[0];
      expect(offer.validUntil).toBeDefined();
    });

    it('should categorize items correctly', async () => {
      const email: EmailMessage = {
        id: 'email_7',
        from: 'sales@vendor.com',
        to: 'restaurant@example.com',
        subject: 'Mixed Items Sale',
        body: `Various items on sale:
        
- Fresh Salmon: $8.99/lb
- Whole Milk: $2.89/gal
- All-Purpose Flour: $3.99/bag
- Chicken Breast: $4.99/lb
- Spinach: $2.99/lb`,
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      const offer = result.offers[0];
      
      const salmon = offer.items.find(item => item.name.includes('Salmon'));
      expect(salmon?.category).toBe('seafood');
      
      const milk = offer.items.find(item => item.name.includes('Milk'));
      expect(milk?.category).toBe('dairy');
      
      const flour = offer.items.find(item => item.name.includes('Flour'));
      expect(flour?.category).toBe('pantry');
      
      const chicken = offer.items.find(item => item.name.includes('Chicken'));
      expect(chicken?.category).toBe('meat');
      
      const spinach = offer.items.find(item => item.name.includes('Spinach'));
      expect(spinach?.category).toBe('produce');
    });

    it('should calculate confidence scores', async () => {
      const highConfidenceEmail: EmailMessage = {
        id: 'email_8',
        from: 'sales@syscofood.com', // Known vendor
        to: 'restaurant@example.com',
        subject: 'Weekly Specials with Great Deals',
        body: `PRODUCE SPECIALS:
- Organic Spinach: $2.99/lb (reg $4.50) - Save 33%!
- Roma Tomatoes: $1.89/lb (reg $2.75) - Save 31%!
- Fresh Basil: $3.25/bunch (reg $4.00) - Save 19%!
- Bell Peppers: $2.49/lb (reg $3.25) - Save 23%!`,
        receivedAt: new Date(),
      };

      const lowConfidenceEmail: EmailMessage = {
        id: 'email_9',
        from: 'unknown@example.com',
        to: 'restaurant@example.com',
        subject: 'Items',
        body: 'Some stuff for sale',
        receivedAt: new Date(),
      };

      const highResult = await parser.parseVendorEmail(highConfidenceEmail);
      const lowResult = await parser.parseVendorEmail(lowConfidenceEmail);

      expect(highResult.confidence).toBeGreaterThan(0.7);
      expect(lowResult.confidence).toBeLessThan(0.3);
    });
  });

  describe('parseMultipleEmails', () => {
    it('should parse multiple emails in batch', async () => {
      const emails: EmailMessage[] = [
        {
          id: 'email_1',
          from: 'sales@syscofood.com',
          to: 'restaurant@example.com',
          subject: 'Weekly Specials',
          body: 'Organic Spinach: $2.99/lb (reg $4.50)',
          receivedAt: new Date(),
        },
        {
          id: 'email_2',
          from: 'orders@usfoodservice.com',
          to: 'restaurant@example.com',
          subject: 'Price Update',
          body: 'Canola Oil: $52.99/case (was $45.99)',
          receivedAt: new Date(),
        },
      ];

      const results = await parser.parseMultipleEmails(emails);

      expect(results).toHaveLength(2);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(true);
      expect(results[0].offers[0].vendorId).toBe('sysco');
      expect(results[1].offers[0].vendorId).toBe('usfoods');
    });

    it('should handle errors in batch processing', async () => {
      const emails: EmailMessage[] = [
        {
          id: 'email_1',
          from: 'sales@syscofood.com',
          to: 'restaurant@example.com',
          subject: 'Weekly Specials',
          body: 'Organic Spinach: $2.99/lb',
          receivedAt: new Date(),
        },
        {
          id: 'email_2',
          from: 'invalid@example.com',
          to: 'restaurant@example.com',
          subject: 'No Items',
          body: 'Just a newsletter',
          receivedAt: new Date(),
        },
      ];

      const results = await parser.parseMultipleEmails(emails);

      expect(results).toHaveLength(2);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[1].errors.length).toBeGreaterThan(0);
    });
  });

  describe('edge cases', () => {
    it('should handle malformed email content', async () => {
      const email: EmailMessage = {
        id: 'email_malformed',
        from: '',
        to: '',
        subject: '',
        body: '',
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(false);
      expect(result.confidence).toBe(0);
    });

    it('should handle emails with special characters', async () => {
      const email: EmailMessage = {
        id: 'email_special',
        from: 'sales@vendor.com',
        to: 'restaurant@example.com',
        subject: '🔥 Hot Deals! 🔥',
        body: '• Premium Beef: $12.99/lb (was $15.99) - 19% OFF! 🥩\n• Fresh Salmon: $9.99/lb ⭐',
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      expect(result.offers[0].items.length).toBeGreaterThan(0);
    });

    it('should handle different price formats', async () => {
      const email: EmailMessage = {
        id: 'email_formats',
        from: 'sales@vendor.com',
        to: 'restaurant@example.com',
        subject: 'Various Price Formats',
        body: `Different pricing formats:
        
Item A: $12.99/lb (reg $15.99)
Item B - $8.50/case - Save 20%
Item C $5.99/each → $7.99/each
Item D: $25.00 per case
Item E - $3.49 lb`,
        receivedAt: new Date(),
      };

      const result = await parser.parseVendorEmail(email);

      expect(result.success).toBe(true);
      expect(result.offers[0].items.length).toBeGreaterThan(2);
    });
  });
});