import { POSData, OrderItem } from '../types/database';
import { logger } from '../utils/logger';

// POS Provider types
export type POSProvider = 'square' | 'toast' | 'clover' | 'resy' | 'generic';

// Raw POS data formats from different providers
export interface RawPOSData {
  provider: POSProvider;
  data: any;
  timestamp: Date;
}

// Normalized POS data structure
export interface NormalizedPOSData {
  timestamp: Date;
  orderItems: OrderItem[];
  totalAmount: number;
  customerCount: number;
  paymentMethod: string;
  orderId?: string;
  tableNumber?: string;
  serverName?: string;
}

// POS connector interface
export interface POSConnector {
  provider: POSProvider;
  validateData(data: any): boolean;
  normalizeData(data: any): NormalizedPOSData;
  extractOrderItems(data: any): OrderItem[];
}

// Base POS connector class
export abstract class BasePOSConnector implements POSConnector {
  abstract provider: POSProvider;
  
  abstract validateData(data: any): boolean;
  abstract normalizeData(data: any): NormalizedPOSData;
  abstract extractOrderItems(data: any): OrderItem[];

  protected generateItemId(name: string, modifiers?: string[]): string {
    const baseId = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    if (modifiers && modifiers.length > 0) {
      const modifierHash = modifiers.join('|').toLowerCase().replace(/[^a-z0-9|]/g, '');
      return `${baseId}-${modifierHash}`;
    }
    return baseId;
  }

  protected calculateTotalPrice(items: OrderItem[]): number {
    return items.reduce((total, item) => total + item.totalPrice, 0);
  }
}

// Square POS connector
export class SquarePOSConnector extends BasePOSConnector {
  provider: POSProvider = 'square';

  validateData(data: any): boolean {
    try {
      if (!data || typeof data !== 'object' || data === null) {
        return false;
      }
      return !!(
        data.id &&
        data.created_at &&
        data.total_money &&
        Array.isArray(data.line_items)
      );
    } catch (error) {
      logger.error('Square POS data validation failed:', error);
      return false;
    }
  }

  normalizeData(data: any): NormalizedPOSData {
    if (!this.validateData(data)) {
      throw new Error('Invalid Square POS data format');
    }

    const orderItems = this.extractOrderItems(data);
    
    return {
      timestamp: new Date(data.created_at),
      orderItems,
      totalAmount: data.total_money.amount / 100, // Square uses cents
      customerCount: 1, // Square doesn't typically track customer count per order
      paymentMethod: data.tenders?.[0]?.type || 'unknown',
      orderId: data.id,
      tableNumber: data.fulfillment?.pickup_details?.pickup_at || undefined,
    };
  }

  extractOrderItems(data: any): OrderItem[] {
    if (!Array.isArray(data.line_items)) {
      return [];
    }

    return data.line_items.map((item: any) => ({
      itemId: this.generateItemId(item.name, item.modifiers?.map((m: any) => m.name)),
      name: item.name,
      quantity: parseInt(item.quantity) || 1,
      unitPrice: item.base_price_money?.amount / 100 || 0,
      totalPrice: item.total_money?.amount / 100 || 0,
      modifiers: item.modifiers?.map((m: any) => m.name) || [],
      category: item.catalog_object_id || 'uncategorized',
    }));
  }
}

// Toast POS connector
export class ToastPOSConnector extends BasePOSConnector {
  provider: POSProvider = 'toast';

  validateData(data: any): boolean {
    try {
      if (!data || typeof data !== 'object' || data === null) {
        return false;
      }
      return !!(
        data.guid &&
        data.openedDate &&
        data.checks &&
        Array.isArray(data.checks)
      );
    } catch (error) {
      logger.error('Toast POS data validation failed:', error);
      return false;
    }
  }

  normalizeData(data: any): NormalizedPOSData {
    if (!this.validateData(data)) {
      throw new Error('Invalid Toast POS data format');
    }

    const orderItems = this.extractOrderItems(data);
    const totalAmount = data.checks.reduce((sum: number, check: any) => 
      sum + (check.amount || 0), 0
    );

    return {
      timestamp: new Date(data.openedDate),
      orderItems,
      totalAmount: totalAmount / 100, // Toast uses cents
      customerCount: data.customerCount || 1,
      paymentMethod: data.checks[0]?.payments?.[0]?.type || 'unknown',
      orderId: data.guid,
      tableNumber: data.table?.name,
      serverName: data.server?.firstName,
    };
  }

  extractOrderItems(data: any): OrderItem[] {
    const items: OrderItem[] = [];
    
    if (!Array.isArray(data.checks)) {
      return items;
    }

    data.checks.forEach((check: any) => {
      if (Array.isArray(check.selections)) {
        check.selections.forEach((selection: any) => {
          items.push({
            itemId: this.generateItemId(selection.item?.name || 'unknown', 
              selection.modifiers?.map((m: any) => m.modifier?.name)),
            name: selection.item?.name || 'Unknown Item',
            quantity: selection.quantity || 1,
            unitPrice: (selection.price || 0) / 100,
            totalPrice: (selection.price || 0) / 100 * (selection.quantity || 1),
            modifiers: selection.modifiers?.map((m: any) => m.modifier?.name) || [],
            category: selection.item?.menuGroup?.name || 'uncategorized',
          });
        });
      }
    });

    return items;
  }
}

// Generic CSV/JSON connector for manual uploads
export class GenericPOSConnector extends BasePOSConnector {
  provider: POSProvider = 'generic';

  validateData(data: any): boolean {
    try {
      if (!data || typeof data !== 'object' || data === null) {
        return false;
      }
      return !!(
        data.timestamp &&
        data.total &&
        Array.isArray(data.items)
      );
    } catch (error) {
      logger.error('Generic POS data validation failed:', error);
      return false;
    }
  }

  normalizeData(data: any): NormalizedPOSData {
    if (!this.validateData(data)) {
      throw new Error('Invalid generic POS data format');
    }

    const orderItems = this.extractOrderItems(data);

    return {
      timestamp: new Date(data.timestamp),
      orderItems,
      totalAmount: parseFloat(data.total) || 0,
      customerCount: parseInt(data.customerCount) || 1,
      paymentMethod: data.paymentMethod || 'unknown',
      orderId: data.orderId,
      tableNumber: data.tableNumber,
      serverName: data.serverName,
    };
  }

  extractOrderItems(data: any): OrderItem[] {
    if (!Array.isArray(data.items)) {
      return [];
    }

    return data.items.map((item: any) => ({
      itemId: this.generateItemId(item.name, item.modifiers),
      name: item.name || 'Unknown Item',
      quantity: parseInt(item.quantity) || 1,
      unitPrice: parseFloat(item.unitPrice) || 0,
      totalPrice: parseFloat(item.totalPrice) || (parseFloat(item.unitPrice) || 0) * (parseInt(item.quantity) || 1),
      modifiers: Array.isArray(item.modifiers) ? item.modifiers : [],
      category: item.category || 'uncategorized',
    }));
  }
}

// POS Connector Factory
export class POSConnectorFactory {
  private static connectors: Map<POSProvider, POSConnector> = new Map([
    ['square', new SquarePOSConnector()],
    ['toast', new ToastPOSConnector()],
    ['generic', new GenericPOSConnector()],
  ]);

  static getConnector(provider: POSProvider): POSConnector {
    const connector = this.connectors.get(provider);
    if (!connector) {
      throw new Error(`Unsupported POS provider: ${provider}`);
    }
    return connector;
  }

  static getSupportedProviders(): POSProvider[] {
    return Array.from(this.connectors.keys());
  }
}