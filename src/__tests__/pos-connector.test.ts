import { 
  SquarePOSConnector, 
  ToastPOSConnector, 
  GenericPOSConnector,
  POSConnectorFactory 
} from '../services/pos-connector';

describe('POS Connector Tests', () => {
  describe('SquarePOSConnector', () => {
    let connector: SquarePOSConnector;

    beforeEach(() => {
      connector = new SquarePOSConnector();
    });

    describe('validateData', () => {
      it('should validate correct Square POS data', () => {
        const validData = {
          id: 'order_123',
          created_at: '2023-01-01T12:00:00Z',
          total_money: { amount: 2500 },
          line_items: [
            {
              name: 'Burger',
              quantity: '1',
              base_price_money: { amount: 1500 },
              total_money: { amount: 1500 }
            }
          ]
        };

        expect(connector.validateData(validData)).toBe(true);
      });

      it('should reject invalid Square POS data', () => {
        const invalidData = {
          id: 'order_123',
          // missing required fields
        };

        expect(connector.validateData(invalidData)).toBe(false);
      });

      it('should handle null/undefined data', () => {
        expect(connector.validateData(null)).toBe(false);
        expect(connector.validateData(undefined)).toBe(false);
      });
    });

    describe('normalizeData', () => {
      it('should normalize valid Square POS data', () => {
        const squareData = {
          id: 'order_123',
          created_at: '2023-01-01T12:00:00Z',
          total_money: { amount: 2500 },
          line_items: [
            {
              name: 'Burger',
              quantity: '1',
              base_price_money: { amount: 1500 },
              total_money: { amount: 1500 }
            },
            {
              name: 'Fries',
              quantity: '2',
              base_price_money: { amount: 500 },
              total_money: { amount: 1000 }
            }
          ],
          tenders: [{ type: 'CARD' }]
        };

        const normalized = connector.normalizeData(squareData);

        expect(normalized.timestamp).toEqual(new Date('2023-01-01T12:00:00Z'));
        expect(normalized.totalAmount).toBe(25.00); // 2500 cents = $25.00
        expect(normalized.customerCount).toBe(1);
        expect(normalized.paymentMethod).toBe('CARD');
        expect(normalized.orderId).toBe('order_123');
        expect(normalized.orderItems).toHaveLength(2);
      });

      it('should throw error for invalid data', () => {
        const invalidData = { invalid: 'data' };
        expect(() => connector.normalizeData(invalidData)).toThrow('Invalid Square POS data format');
      });
    });

    describe('extractOrderItems', () => {
      it('should extract order items correctly', () => {
        const squareData = {
          line_items: [
            {
              name: 'Burger',
              quantity: '2',
              base_price_money: { amount: 1500 },
              total_money: { amount: 3000 },
              modifiers: [{ name: 'Extra Cheese' }]
            }
          ]
        };

        const items = connector.extractOrderItems(squareData);

        expect(items).toHaveLength(1);
        expect(items[0].name).toBe('Burger');
        expect(items[0].quantity).toBe(2);
        expect(items[0].unitPrice).toBe(15.00);
        expect(items[0].totalPrice).toBe(30.00);
        expect(items[0].modifiers).toEqual(['Extra Cheese']);
      });

      it('should handle empty line items', () => {
        const squareData = { line_items: [] };
        const items = connector.extractOrderItems(squareData);
        expect(items).toHaveLength(0);
      });
    });
  });

  describe('ToastPOSConnector', () => {
    let connector: ToastPOSConnector;

    beforeEach(() => {
      connector = new ToastPOSConnector();
    });

    describe('validateData', () => {
      it('should validate correct Toast POS data', () => {
        const validData = {
          guid: 'toast_order_123',
          openedDate: '2023-01-01T12:00:00Z',
          checks: [
            {
              amount: 2500,
              selections: [
                {
                  item: { name: 'Pizza' },
                  quantity: 1,
                  price: 2500
                }
              ]
            }
          ]
        };

        expect(connector.validateData(validData)).toBe(true);
      });

      it('should reject invalid Toast POS data', () => {
        const invalidData = {
          guid: 'toast_order_123',
          // missing required fields
        };

        expect(connector.validateData(invalidData)).toBe(false);
      });
    });

    describe('normalizeData', () => {
      it('should normalize valid Toast POS data', () => {
        const toastData = {
          guid: 'toast_order_123',
          openedDate: '2023-01-01T12:00:00Z',
          customerCount: 2,
          checks: [
            {
              amount: 2500,
              payments: [{ type: 'CREDIT_CARD' }],
              selections: [
                {
                  item: { name: 'Pizza', menuGroup: { name: 'Entrees' } },
                  quantity: 1,
                  price: 2500
                }
              ]
            }
          ],
          table: { name: 'Table 5' },
          server: { firstName: 'John' }
        };

        const normalized = connector.normalizeData(toastData);

        expect(normalized.timestamp).toEqual(new Date('2023-01-01T12:00:00Z'));
        expect(normalized.totalAmount).toBe(25.00);
        expect(normalized.customerCount).toBe(2);
        expect(normalized.paymentMethod).toBe('CREDIT_CARD');
        expect(normalized.orderId).toBe('toast_order_123');
        expect(normalized.tableNumber).toBe('Table 5');
        expect(normalized.serverName).toBe('John');
      });
    });
  });

  describe('GenericPOSConnector', () => {
    let connector: GenericPOSConnector;

    beforeEach(() => {
      connector = new GenericPOSConnector();
    });

    describe('validateData', () => {
      it('should validate correct generic POS data', () => {
        const validData = {
          timestamp: '2023-01-01T12:00:00Z',
          total: '25.00',
          items: [
            {
              name: 'Sandwich',
              quantity: '1',
              unitPrice: '12.50',
              totalPrice: '12.50'
            }
          ]
        };

        expect(connector.validateData(validData)).toBe(true);
      });

      it('should reject invalid generic POS data', () => {
        const invalidData = {
          timestamp: '2023-01-01T12:00:00Z',
          // missing required fields
        };

        expect(connector.validateData(invalidData)).toBe(false);
      });
    });

    describe('normalizeData', () => {
      it('should normalize valid generic POS data', () => {
        const genericData = {
          timestamp: '2023-01-01T12:00:00Z',
          total: '25.00',
          customerCount: '3',
          paymentMethod: 'cash',
          orderId: 'generic_123',
          items: [
            {
              name: 'Sandwich',
              quantity: '2',
              unitPrice: '12.50',
              totalPrice: '25.00',
              category: 'lunch'
            }
          ]
        };

        const normalized = connector.normalizeData(genericData);

        expect(normalized.timestamp).toEqual(new Date('2023-01-01T12:00:00Z'));
        expect(normalized.totalAmount).toBe(25.00);
        expect(normalized.customerCount).toBe(3);
        expect(normalized.paymentMethod).toBe('cash');
        expect(normalized.orderId).toBe('generic_123');
        expect(normalized.orderItems).toHaveLength(1);
        expect(normalized.orderItems[0].category).toBe('lunch');
      });
    });
  });

  describe('POSConnectorFactory', () => {
    it('should return correct connector for supported providers', () => {
      expect(POSConnectorFactory.getConnector('square')).toBeInstanceOf(SquarePOSConnector);
      expect(POSConnectorFactory.getConnector('toast')).toBeInstanceOf(ToastPOSConnector);
      expect(POSConnectorFactory.getConnector('generic')).toBeInstanceOf(GenericPOSConnector);
    });

    it('should throw error for unsupported provider', () => {
      expect(() => POSConnectorFactory.getConnector('unsupported' as any)).toThrow('Unsupported POS provider: unsupported');
    });

    it('should return list of supported providers', () => {
      const providers = POSConnectorFactory.getSupportedProviders();
      expect(providers).toContain('square');
      expect(providers).toContain('toast');
      expect(providers).toContain('generic');
    });
  });
});