// Demo data generator for showcasing IOT functionality

export const generateDemoPOSData = () => {
  const items = [
    'Classic Burger', 'Cheeseburger', 'Chicken Sandwich', 'Fish & Chips',
    'Caesar Salad', 'Garden Salad', 'Tomato Soup', 'Clam Chowder',
    'Grilled Salmon', 'Ribeye Steak', 'Chicken Parmesan', 'Pasta Primavera',
    'French Fries', 'Onion Rings', 'Mozzarella Sticks', 'Wings',
    'Chocolate Cake', 'Apple Pie', 'Ice Cream', 'Cheesecake'
  ];

  const data = [];
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30); // 30 days ago

  for (let day = 0; day < 30; day++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + day);
    
    // Generate 20-50 orders per day
    const ordersPerDay = Math.floor(Math.random() * 30) + 20;
    
    for (let order = 0; order < ordersPerDay; order++) {
      const orderItems = [];
      const itemCount = Math.floor(Math.random() * 4) + 1; // 1-4 items per order
      
      for (let i = 0; i < itemCount; i++) {
        const item = items[Math.floor(Math.random() * items.length)];
        const quantity = Math.floor(Math.random() * 3) + 1;
        const unitPrice = Math.random() * 20 + 8; // $8-28 per item
        
        orderItems.push({
          name: item,
          quantity,
          unitPrice: Math.round(unitPrice * 100) / 100,
          totalPrice: Math.round(quantity * unitPrice * 100) / 100
        });
      }
      
      const totalAmount = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
      const customerCount = Math.floor(Math.random() * 4) + 1; // 1-4 customers per order
      
      // Add some time variation throughout the day
      const hour = Math.floor(Math.random() * 14) + 8; // 8 AM to 10 PM
      const minute = Math.floor(Math.random() * 60);
      currentDate.setHours(hour, minute, 0, 0);
      
      data.push({
        timestamp: currentDate.toISOString(),
        total: totalAmount.toFixed(2),
        customerCount: customerCount.toString(),
        paymentMethod: Math.random() > 0.3 ? 'card' : 'cash',
        items: orderItems
      });
    }
  }
  
  return data;
};

export const generateDemoVendorOffers = () => {
  return [
    {
      id: '1',
      vendorName: 'Sysco',
      items: [
        {
          name: 'Organic Spinach',
          price: 2.99,
          originalPrice: 4.50,
          discount: 34,
          unit: 'lb'
        },
        {
          name: 'Ground Beef 80/20',
          price: 4.99,
          originalPrice: 6.25,
          discount: 20,
          unit: 'lb'
        },
        {
          name: 'Roma Tomatoes',
          price: 1.89,
          originalPrice: 2.75,
          discount: 31,
          unit: 'lb'
        }
      ],
      specialType: 'discount' as const,
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date().toISOString()
    },
    {
      id: '2',
      vendorName: 'US Foods',
      items: [
        {
          name: 'Canola Oil',
          price: 52.99,
          originalPrice: 45.99,
          unit: 'case'
        },
        {
          name: 'All-Purpose Flour',
          price: 21.75,
          originalPrice: 18.50,
          unit: 'bag'
        }
      ],
      specialType: 'price_change' as const,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      vendorName: 'Restaurant Depot',
      items: [
        {
          name: 'Ribeye Steaks (Choice)',
          price: 11.99,
          originalPrice: 16.99,
          discount: 29,
          unit: 'lb'
        },
        {
          name: 'Jumbo Shrimp (16/20)',
          price: 12.99,
          originalPrice: 18.99,
          discount: 32,
          unit: 'lb'
        }
      ],
      specialType: 'discount' as const,
      validUntil: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  ];
};

export const generateDemoForecast = () => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  
  // Base covers vary by day of week
  const baseCoversByDay = [45, 35, 40, 50, 65, 85, 75]; // Sun-Sat
  const baseCovers = baseCoversByDay[dayOfWeek];
  
  // Add some randomness
  const predictedCovers = Math.floor(baseCovers + (Math.random() - 0.5) * 10);
  
  const topMovers = [
    {
      name: 'Classic Burger',
      predictedQuantity: Math.floor(predictedCovers * 0.3),
      confidence: 0.85
    },
    {
      name: 'French Fries',
      predictedQuantity: Math.floor(predictedCovers * 0.4),
      confidence: 0.78
    },
    {
      name: 'Caesar Salad',
      predictedQuantity: Math.floor(predictedCovers * 0.2),
      confidence: 0.72
    }
  ];
  
  const wasteAlerts = [
    {
      ingredient: 'Spinach',
      severity: 'MEDIUM' as const,
      recommendation: 'Low predicted usage. Consider reducing prep or finding alternative uses.'
    },
    {
      ingredient: 'Tomatoes',
      severity: 'LOW' as const,
      recommendation: 'Moderate usage expected. Monitor closely.'
    }
  ];
  
  const reasoning = [
    `Base prediction for ${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek]}: ${baseCovers} covers`,
    'Top predicted item: Classic Burger (high historical demand)',
    'Weather impact: Clear skies expected (+5% adjustment)',
    'No major local events detected'
  ];
  
  return {
    date: today.toISOString().split('T')[0],
    predictedCovers,
    confidenceLevel: 0.78,
    topMovers,
    wasteAlerts,
    reasoning
  };
};