import { logger } from '../utils/logger';
import { EmailMessage } from './email-integration';

export interface VendorOffer {
  vendorId: string;
  vendorName: string;
  items: VendorItem[];
  specialType: 'discount' | 'special' | 'price_change';
  validUntil?: Date;
  terms?: string;
  parsedFrom: EmailContent;
  confidence: number;
}

export interface VendorItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  availability?: string;
  specifications?: Record<string, any>;
}

export interface EmailContent {
  from: string;
  subject: string;
  body: string;
  receivedAt: Date;
}

export interface ParsedPriceInfo {
  currentPrice: number;
  originalPrice?: number;
  discount?: number;
  unit: string;
  currency: string;
}

export interface ParsingResult {
  success: boolean;
  offers: VendorOffer[];
  errors: string[];
  confidence: number;
}

export class VendorEmailParser {
  private vendorPatterns: Map<string, VendorPattern>;

  constructor() {
    this.vendorPatterns = new Map();
    this.initializeVendorPatterns();
  }

  /**
   * Parse vendor email to extract offers and deals
   */
  async parseVendorEmail(email: EmailMessage): Promise<ParsingResult> {
    try {
      logger.info(`Parsing vendor email from ${email.from}: "${email.subject}"`);

      const vendorInfo = this.identifyVendor(email);
      const specialType = this.determineSpecialType(email);
      const items = this.extractItems(email);
      const validUntil = this.extractValidUntil(email);
      const terms = this.extractTerms(email);

      if (items.length === 0) {
        return {
          success: false,
          offers: [],
          errors: ['No items found in email'],
          confidence: 0,
        };
      }

      const offer: VendorOffer = {
        vendorId: vendorInfo.id,
        vendorName: vendorInfo.name,
        items,
        specialType,
        validUntil,
        terms,
        parsedFrom: {
          from: email.from,
          subject: email.subject,
          body: email.body,
          receivedAt: email.receivedAt,
        },
        confidence: this.calculateConfidence(email, items),
      };

      return {
        success: true,
        offers: [offer],
        errors: [],
        confidence: offer.confidence,
      };
    } catch (error) {
      logger.error('Error parsing vendor email:', error);
      return {
        success: false,
        offers: [],
        errors: [error instanceof Error ? error.message : 'Unknown parsing error'],
        confidence: 0,
      };
    }
  }

  /**
   * Parse multiple emails in batch
   */
  async parseMultipleEmails(emails: EmailMessage[]): Promise<ParsingResult[]> {
    const results: ParsingResult[] = [];

    for (const email of emails) {
      try {
        const result = await this.parseVendorEmail(email);
        results.push(result);
      } catch (error) {
        logger.error(`Error parsing email ${email.id}:`, error);
        results.push({
          success: false,
          offers: [],
          errors: [error instanceof Error ? error.message : 'Unknown error'],
          confidence: 0,
        });
      }
    }

    return results;
  }

  /**
   * Identify vendor from email metadata
   */
  private identifyVendor(email: EmailMessage): { id: string; name: string } {
    const fromDomain = email.from.split('@')[1]?.toLowerCase() || '';
    
    // Known vendor mappings
    const vendorMappings: { [domain: string]: { id: string; name: string } } = {
      'syscofood.com': { id: 'sysco', name: 'Sysco' },
      'usfoodservice.com': { id: 'usfoods', name: 'US Foods' },
      'performancefoodgroup.com': { id: 'pfg', name: 'Performance Food Group' },
      'restaurantdepot.com': { id: 'rdepot', name: 'Restaurant Depot' },
      'chefswarehouse.com': { id: 'chefs', name: "Chef's Warehouse" },
      'reinhartfoodservice.com': { id: 'reinhart', name: 'Reinhart FoodService' },
    };

    for (const [domain, vendor] of Object.entries(vendorMappings)) {
      if (fromDomain.includes(domain)) {
        return vendor;
      }
    }

    // Fallback: extract vendor name from email or domain
    const fallbackName = fromDomain.split('.')[0] || 'Unknown Vendor';
    return {
      id: fallbackName.toLowerCase().replace(/[^a-z0-9]/g, ''),
      name: fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
    };
  }

  /**
   * Determine the type of special offer
   */
  private determineSpecialType(email: EmailMessage): 'discount' | 'special' | 'price_change' {
    const content = (email.subject + ' ' + email.body).toLowerCase();

    // Price increase/change indicators
    const priceChangeKeywords = [
      'price increase', 'price change', 'new pricing', 'effective',
      'price adjustment', 'cost increase', 'pricing update'
    ];

    // Discount/sale indicators
    const discountKeywords = [
      'sale', 'discount', 'off', 'save', 'deal', 'special',
      'promotion', 'flash sale', 'limited time', '%'
    ];

    if (priceChangeKeywords.some(keyword => content.includes(keyword))) {
      return 'price_change';
    }

    if (discountKeywords.some(keyword => content.includes(keyword))) {
      return 'discount';
    }

    return 'special';
  }

  /**
   * Extract items and pricing from email content
   */
  private extractItems(email: EmailMessage): VendorItem[] {
    const items: VendorItem[] = [];
    const content = email.body;

    // Regex patterns for different price formats
    const pricePatterns = [
      // Format: "Item Name: $12.99/lb (reg $15.99)"
      /([^:\n]+):\s*\$(\d+\.?\d*)\/([\w]+)(?:\s*\(reg\s*\$(\d+\.?\d*)\))?/gi,
      // Format: "Item Name - $12.99/lb - Save 20%"
      /([^-\n]+)-\s*\$(\d+\.?\d*)\/([\w]+)(?:\s*-\s*Save\s*(\d+)%)?/gi,
      // Format: "Item Name $12.99/lb → $15.99/lb"
      /([^$\n]+)\$(\d+\.?\d*)\/([\w]+)\s*→\s*\$(\d+\.?\d*)/gi,
    ];

    let itemIndex = 0;
    for (const pattern of pricePatterns) {
      let match;
      while ((match = pattern.exec(content)) !== null) {
        const [, name, price, unit, originalPrice] = match;
        
        if (name && price && unit) {
          const cleanName = name.trim().replace(/^[-•*]\s*/, '');
          const currentPrice = parseFloat(price);
          const origPrice = originalPrice ? parseFloat(originalPrice) : undefined;
          
          const item: VendorItem = {
            id: `item_${itemIndex++}`,
            name: cleanName,
            category: this.categorizeItem(cleanName),
            unit: unit.toLowerCase(),
            price: currentPrice,
            originalPrice: origPrice,
            discount: origPrice ? Math.round(((origPrice - currentPrice) / origPrice) * 100) : undefined,
            availability: this.extractAvailability(content, cleanName),
          };

          items.push(item);
        }
      }
    }

    // If no items found with regex, try simpler extraction
    if (items.length === 0) {
      items.push(...this.extractItemsSimple(content));
    }

    return items;
  }

  /**
   * Simple item extraction as fallback
   */
  private extractItemsSimple(content: string): VendorItem[] {
    const items: VendorItem[] = [];
    const lines = content.split('\n');
    
    let itemIndex = 0;
    for (const line of lines) {
      // Look for lines with dollar signs and common units
      const priceMatch = line.match(/\$(\d+\.?\d*)/);
      const unitMatch = line.match(/\/(lb|oz|gal|case|each|bunch|pkg)/i);
      
      if (priceMatch && unitMatch) {
        const price = parseFloat(priceMatch[1]);
        const unit = unitMatch[1].toLowerCase();
        
        // Extract item name (everything before the price)
        const nameMatch = line.substring(0, line.indexOf('$')).trim();
        if (nameMatch.length > 0) {
          items.push({
            id: `item_${itemIndex++}`,
            name: nameMatch.replace(/^[-•*]\s*/, ''),
            category: this.categorizeItem(nameMatch),
            unit,
            price,
          });
        }
      }
    }

    return items;
  }

  /**
   * Categorize items based on name
   */
  private categorizeItem(itemName: string): string {
    const name = itemName.toLowerCase();
    
    const categories = {
      'produce': ['lettuce', 'tomato', 'onion', 'spinach', 'basil', 'fruit', 'vegetable'],
      'meat': ['beef', 'chicken', 'pork', 'lamb', 'turkey', 'steak', 'ground'],
      'seafood': ['fish', 'salmon', 'shrimp', 'crab', 'lobster', 'tuna'],
      'dairy': ['milk', 'cheese', 'butter', 'cream', 'yogurt'],
      'pantry': ['flour', 'sugar', 'oil', 'salt', 'pepper', 'spice'],
      'frozen': ['frozen', 'ice cream'],
      'beverage': ['juice', 'soda', 'water', 'coffee', 'tea'],
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => name.includes(keyword))) {
        return category;
      }
    }

    return 'other';
  }

  /**
   * Extract availability information
   */
  private extractAvailability(content: string, itemName: string): string | undefined {
    const availabilityPatterns = [
      'limited time',
      'while supplies last',
      'limited quantities',
      'this week only',
      'limited stock',
    ];

    const contentLower = content.toLowerCase();
    for (const pattern of availabilityPatterns) {
      if (contentLower.includes(pattern)) {
        return pattern;
      }
    }

    return undefined;
  }

  /**
   * Extract valid until date
   */
  private extractValidUntil(email: EmailMessage): Date | undefined {
    const content = email.body.toLowerCase();
    
    // Look for date patterns
    const datePatterns = [
      /valid\s+(?:through|until|till)\s+(\w+\s+\d{1,2}(?:st|nd|rd|th)?)/gi,
      /expires?\s+(\w+\s+\d{1,2}(?:st|nd|rd|th)?)/gi,
      /offer\s+ends?\s+(\w+\s+\d{1,2}(?:st|nd|rd|th)?)/gi,
      /(\d{1,2}\/\d{1,2}\/\d{2,4})/g,
    ];

    for (const pattern of datePatterns) {
      const match = pattern.exec(content);
      if (match) {
        try {
          const dateStr = match[1];
          const parsedDate = new Date(dateStr);
          if (!isNaN(parsedDate.getTime())) {
            return parsedDate;
          }
        } catch (error) {
          // Continue to next pattern
        }
      }
    }

    return undefined;
  }

  /**
   * Extract terms and conditions
   */
  private extractTerms(email: EmailMessage): string | undefined {
    const content = email.body;
    
    const termsPatterns = [
      /minimum\s+order\s+\$(\d+)/gi,
      /free\s+delivery\s+on\s+orders\s+over\s+\$(\d+)/gi,
      /use\s+code:?\s+(\w+)/gi,
      /contact\s+your\s+sales\s+rep/gi,
    ];

    const terms: string[] = [];
    
    for (const pattern of termsPatterns) {
      const matches = content.matchAll(pattern);
      for (const match of matches) {
        terms.push(match[0]);
      }
    }

    return terms.length > 0 ? terms.join('. ') : undefined;
  }

  /**
   * Calculate parsing confidence score
   */
  private calculateConfidence(email: EmailMessage, items: VendorItem[]): number {
    let confidence = 0;

    // Base confidence from having items
    if (items.length > 0) confidence += 0.3;
    if (items.length > 3) confidence += 0.1;

    // Confidence from price information
    const itemsWithPrices = items.filter(item => item.price > 0);
    if (itemsWithPrices.length > 0) {
      confidence += 0.2 * (itemsWithPrices.length / items.length);
    }

    // Confidence from vendor identification
    const knownVendor = this.identifyVendor(email);
    if (knownVendor.id !== 'unknown') confidence += 0.2;

    // Confidence from structured content
    const hasStructuredContent = email.body.includes(':') || email.body.includes('-');
    if (hasStructuredContent) confidence += 0.1;

    // Confidence from discount information
    const itemsWithDiscounts = items.filter(item => item.discount);
    if (itemsWithDiscounts.length > 0) confidence += 0.1;

    return Math.min(confidence, 1.0);
  }

  /**
   * Initialize vendor-specific parsing patterns
   */
  private initializeVendorPatterns(): void {
    // This would contain vendor-specific parsing rules
    // For now, we'll use generic patterns
    this.vendorPatterns.set('sysco', {
      pricePattern: /([^:]+):\s*\$(\d+\.?\d*)\/([\w]+)/gi,
      discountPattern: /save\s+(\d+)%/gi,
      categoryMarkers: ['PRODUCE SPECIALS:', 'MEAT & SEAFOOD:', 'DAIRY SPECIALS:'],
    });
  }
}

interface VendorPattern {
  pricePattern: RegExp;
  discountPattern: RegExp;
  categoryMarkers: string[];
}

/**
 * Factory function to create vendor email parser
 */
export function createVendorEmailParser(): VendorEmailParser {
  return new VendorEmailParser();
}