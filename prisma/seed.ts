import { PrismaClient, UserRole, POSStatus, VendorConnectionType, VendorConnectionStatus, SpecialType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create sample restaurants
  const restaurant1 = await prisma.restaurant.create({
    data: {
      name: 'Bella Vista Italian',
      address: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94102',
      latitude: 37.7749,
      longitude: -122.4194,
    },
  });

  const restaurant2 = await prisma.restaurant.create({
    data: {
      name: 'Taco Libre',
      address: '456 Mission Street',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94105',
      latitude: 37.7849,
      longitude: -122.4094,
    },
  });

  console.log('✅ Created restaurants');

  // Create users for restaurants
  const hashedPassword = await bcrypt.hash('password123', 10);

  await prisma.user.create({
    data: {
      email: 'owner@bellavista.com',
      passwordHash: hashedPassword,
      restaurantId: restaurant1.id,
      role: UserRole.OWNER,
      firstName: 'Marco',
      lastName: 'Rossi',
    },
  });

  await prisma.user.create({
    data: {
      email: 'manager@bellavista.com',
      passwordHash: hashedPassword,
      restaurantId: restaurant1.id,
      role: UserRole.MANAGER,
      firstName: 'Sofia',
      lastName: 'Bianchi',
    },
  });

  await prisma.user.create({
    data: {
      email: 'owner@tacolibre.com',
      passwordHash: hashedPassword,
      restaurantId: restaurant2.id,
      role: UserRole.OWNER,
      firstName: 'Carlos',
      lastName: 'Rodriguez',
    },
  });

  console.log('✅ Created users');

  // Create brand profiles
  await prisma.brandProfile.create({
    data: {
      restaurantId: restaurant1.id,
      cuisineTypes: JSON.stringify(['Italian', 'Mediterranean']),
      dietaryRestrictions: JSON.stringify(['vegetarian-friendly', 'gluten-free-options']),
      sourcingPreferences: JSON.stringify({
        organic: true,
        local: true,
        sustainable: true,
        preferences: ['San Francisco Bay Area suppliers', 'Certified organic produce']
      }),
      priceRangeMin: 15.00,
      priceRangeMax: 45.00,
      priceRangeCurrency: 'USD',
      qualityStandards: JSON.stringify({
        ingredients: 'premium',
        preparation: 'traditional',
        standards: ['Fresh pasta made daily', 'Imported Italian cheeses', 'Organic vegetables']
      }),
      allergenPolicies: JSON.stringify({
        glutenFree: true,
        nutFree: false,
        dairyFree: true,
        policies: ['Separate gluten-free prep area', 'Clear allergen labeling on menu']
      }),
    },
  });

  await prisma.brandProfile.create({
    data: {
      restaurantId: restaurant2.id,
      cuisineTypes: JSON.stringify(['Mexican', 'Tex-Mex']),
      dietaryRestrictions: JSON.stringify(['vegan-options', 'gluten-free-options']),
      sourcingPreferences: JSON.stringify({
        local: true,
        sustainable: false,
        preferences: ['Local California produce', 'Authentic Mexican spices']
      }),
      priceRangeMin: 8.00,
      priceRangeMax: 18.00,
      priceRangeCurrency: 'USD',
      qualityStandards: JSON.stringify({
        ingredients: 'fresh',
        preparation: 'authentic',
        standards: ['House-made tortillas', 'Fresh guacamole daily', 'Locally sourced proteins']
      }),
      allergenPolicies: JSON.stringify({
        glutenFree: true,
        nutFree: true,
        dairyFree: true,
        policies: ['Corn tortillas available', 'Vegan cheese options']
      }),
    },
  });

  console.log('✅ Created brand profiles');

  // Create POS integrations
  await prisma.pOSIntegration.create({
    data: {
      restaurantId: restaurant1.id,
      provider: 'Square',
      status: POSStatus.ACTIVE,
      lastSync: new Date(),
    },
  });

  await prisma.pOSIntegration.create({
    data: {
      restaurantId: restaurant2.id,
      provider: 'Toast',
      status: POSStatus.ACTIVE,
      lastSync: new Date(),
    },
  });

  console.log('✅ Created POS integrations');

  // Create vendor connections
  await prisma.vendorConnection.create({
    data: {
      restaurantId: restaurant1.id,
      vendorName: 'Sysco San Francisco',
      connectionType: VendorConnectionType.EMAIL,
      status: VendorConnectionStatus.ACTIVE,
      credentials: JSON.stringify({
        email: 'orders@syscosf.com',
        contactPerson: 'John Smith'
      }),
    },
  });

  await prisma.vendorConnection.create({
    data: {
      restaurantId: restaurant1.id,
      vendorName: 'Bay Area Produce',
      connectionType: VendorConnectionType.EMAIL,
      status: VendorConnectionStatus.ACTIVE,
      credentials: JSON.stringify({
        email: 'specials@bayareaproduce.com',
        contactPerson: 'Maria Garcia'
      }),
    },
  });

  await prisma.vendorConnection.create({
    data: {
      restaurantId: restaurant2.id,
      vendorName: 'US Foods',
      connectionType: VendorConnectionType.EMAIL,
      status: VendorConnectionStatus.ACTIVE,
      credentials: JSON.stringify({
        email: 'sales@usfoods.com',
        contactPerson: 'David Johnson'
      }),
    },
  });

  console.log('✅ Created vendor connections');

  // Create sample recipes
  await prisma.recipe.create({
    data: {
      restaurantId: restaurant1.id,
      name: 'Spaghetti Carbonara',
      ingredients: JSON.stringify([
        { name: 'Spaghetti', quantity: 1, unit: 'lb', cost: 2.50 },
        { name: 'Pancetta', quantity: 0.5, unit: 'lb', cost: 8.00 },
        { name: 'Eggs', quantity: 4, unit: 'each', cost: 1.20 },
        { name: 'Parmesan Cheese', quantity: 0.25, unit: 'lb', cost: 6.00 },
        { name: 'Black Pepper', quantity: 0.1, unit: 'oz', cost: 0.50 }
      ]),
      costPerServing: 4.55,
      allergens: JSON.stringify(['eggs', 'dairy', 'gluten']),
      category: 'Pasta',
    },
  });

  await prisma.recipe.create({
    data: {
      restaurantId: restaurant1.id,
      name: 'Margherita Pizza',
      ingredients: JSON.stringify([
        { name: 'Pizza Dough', quantity: 1, unit: 'each', cost: 1.50 },
        { name: 'San Marzano Tomatoes', quantity: 0.5, unit: 'cup', cost: 2.00 },
        { name: 'Fresh Mozzarella', quantity: 4, unit: 'oz', cost: 4.50 },
        { name: 'Fresh Basil', quantity: 0.25, unit: 'oz', cost: 1.00 },
        { name: 'Olive Oil', quantity: 1, unit: 'tbsp', cost: 0.25 }
      ]),
      costPerServing: 9.25,
      allergens: JSON.stringify(['dairy', 'gluten']),
      category: 'Pizza',
    },
  });

  await prisma.recipe.create({
    data: {
      restaurantId: restaurant2.id,
      name: 'Carnitas Tacos',
      ingredients: JSON.stringify([
        { name: 'Pork Shoulder', quantity: 0.25, unit: 'lb', cost: 3.00 },
        { name: 'Corn Tortillas', quantity: 3, unit: 'each', cost: 0.75 },
        { name: 'White Onion', quantity: 0.25, unit: 'each', cost: 0.25 },
        { name: 'Cilantro', quantity: 0.1, unit: 'oz', cost: 0.30 },
        { name: 'Lime', quantity: 0.5, unit: 'each', cost: 0.25 }
      ]),
      costPerServing: 4.55,
      allergens: JSON.stringify([]),
      category: 'Tacos',
    },
  });

  console.log('✅ Created recipes');

  // Create sample POS data (last 30 days)
  const today = new Date();
  const posDataEntries: Array<{
    restaurantId: string;
    timestamp: Date;
    orderItems: string;
    totalAmount: number;
    customerCount: number;
    paymentMethod: string;
  }> = [];

  for (let i = 0; i < 30; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Bella Vista - higher volume on weekends
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const bellaVistaCovers = isWeekend ? Math.floor(Math.random() * 50) + 80 : Math.floor(Math.random() * 30) + 40;
    
    posDataEntries.push({
      restaurantId: restaurant1.id,
      timestamp: date,
      orderItems: JSON.stringify([
        { name: 'Spaghetti Carbonara', quantity: Math.floor(bellaVistaCovers * 0.3), price: 18.00 },
        { name: 'Margherita Pizza', quantity: Math.floor(bellaVistaCovers * 0.25), price: 16.00 },
        { name: 'Caesar Salad', quantity: Math.floor(bellaVistaCovers * 0.2), price: 12.00 },
        { name: 'Tiramisu', quantity: Math.floor(bellaVistaCovers * 0.15), price: 8.00 }
      ]),
      totalAmount: bellaVistaCovers * (Math.random() * 10 + 20), // $20-30 average per customer
      customerCount: bellaVistaCovers,
      paymentMethod: Math.random() > 0.3 ? 'credit_card' : 'cash',
    });

    // Taco Libre - consistent volume, higher on Friday/Saturday
    const tacoLibreCovers = (date.getDay() === 5 || date.getDay() === 6) ? 
      Math.floor(Math.random() * 40) + 60 : Math.floor(Math.random() * 20) + 35;
    
    posDataEntries.push({
      restaurantId: restaurant2.id,
      timestamp: date,
      orderItems: JSON.stringify([
        { name: 'Carnitas Tacos', quantity: Math.floor(tacoLibreCovers * 0.4), price: 12.00 },
        { name: 'Chicken Burrito', quantity: Math.floor(tacoLibreCovers * 0.3), price: 10.00 },
        { name: 'Guacamole & Chips', quantity: Math.floor(tacoLibreCovers * 0.25), price: 8.00 },
        { name: 'Horchata', quantity: Math.floor(tacoLibreCovers * 0.2), price: 4.00 }
      ]),
      totalAmount: tacoLibreCovers * (Math.random() * 5 + 12), // $12-17 average per customer
      customerCount: tacoLibreCovers,
      paymentMethod: Math.random() > 0.4 ? 'credit_card' : 'cash',
    });
  }

  await prisma.pOSData.createMany({
    data: posDataEntries,
  });

  console.log('✅ Created POS data (30 days)');

  // Create sample vendor offers
  await prisma.vendorOffer.create({
    data: {
      restaurantId: restaurant1.id,
      vendorId: 'sysco-sf-001',
      vendorName: 'Sysco San Francisco',
      items: JSON.stringify([
        { name: 'San Marzano Tomatoes', originalPrice: 4.50, specialPrice: 3.75, unit: 'can', description: '28oz cans' },
        { name: 'Parmesan Cheese', originalPrice: 24.00, specialPrice: 20.00, unit: 'lb', description: 'Aged 24 months' }
      ]),
      specialType: SpecialType.DISCOUNT,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      terms: '15% off select Italian ingredients. Minimum order $200.',
      parsedFrom: JSON.stringify({
        subject: 'Weekly Italian Specials - Save 15%',
        sender: 'specials@syscosf.com',
        receivedAt: new Date()
      }),
    },
  });

  await prisma.vendorOffer.create({
    data: {
      restaurantId: restaurant2.id,
      vendorId: 'usfoods-001',
      vendorName: 'US Foods',
      items: JSON.stringify([
        { name: 'Pork Shoulder', originalPrice: 4.50, specialPrice: 3.99, unit: 'lb', description: 'Fresh, never frozen' },
        { name: 'Avocados', originalPrice: 2.25, specialPrice: 1.89, unit: 'each', description: 'Hass avocados, ripe' }
      ]),
      specialType: SpecialType.SPECIAL,
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      terms: 'Flash sale - limited quantities available',
      parsedFrom: JSON.stringify({
        subject: 'Flash Sale: Pork & Avocados',
        sender: 'deals@usfoods.com',
        receivedAt: new Date()
      }),
    },
  });

  console.log('✅ Created vendor offers');

  // Create sample daily forecasts
  const forecastEntries: Array<{
    restaurantId: string;
    date: Date;
    predictedCovers: number;
    confidenceLevel: number;
    topMovers: string;
    wasteAlerts: string;
    weatherImpact: string;
    eventImpact: string;
  }> = [];
  
  for (let i = 0; i < 7; i++) {
    const forecastDate = new Date(today);
    forecastDate.setDate(forecastDate.getDate() + i);
    
    const isWeekend = forecastDate.getDay() === 0 || forecastDate.getDay() === 6;
    
    // Bella Vista forecast
    const bellaVistaForecast = isWeekend ? Math.floor(Math.random() * 20) + 90 : Math.floor(Math.random() * 15) + 50;
    
    forecastEntries.push({
      restaurantId: restaurant1.id,
      date: forecastDate,
      predictedCovers: bellaVistaForecast,
      confidenceLevel: 0.85 + Math.random() * 0.1, // 85-95% confidence
      topMovers: JSON.stringify([
        { name: 'Spaghetti Carbonara', predictedQuantity: Math.floor(bellaVistaForecast * 0.3), confidence: 0.9 },
        { name: 'Margherita Pizza', predictedQuantity: Math.floor(bellaVistaForecast * 0.25), confidence: 0.85 },
        { name: 'Caesar Salad', predictedQuantity: Math.floor(bellaVistaForecast * 0.2), confidence: 0.8 }
      ]),
      wasteAlerts: JSON.stringify(i < 2 ? [
        { ingredient: 'Fresh Basil', risk: 'high', daysUntilExpiry: 2, suggestion: 'Use in daily special or prep pesto' }
      ] : []),
      weatherImpact: JSON.stringify({
        condition: i === 2 ? 'rain' : 'clear',
        temperatureF: Math.floor(Math.random() * 15) + 65,
        impact: i === 2 ? 'negative' : 'neutral',
        adjustment: i === 2 ? -10 : 0
      }),
      eventImpact: JSON.stringify(i === 5 ? [
        { name: 'Giants Game', type: 'sports', impact: 'positive', adjustment: 15 }
      ] : []),
    });

    // Taco Libre forecast
    const tacoLibreForecast = (forecastDate.getDay() === 5 || forecastDate.getDay() === 6) ? 
      Math.floor(Math.random() * 25) + 70 : Math.floor(Math.random() * 15) + 40;
    
    forecastEntries.push({
      restaurantId: restaurant2.id,
      date: forecastDate,
      predictedCovers: tacoLibreForecast,
      confidenceLevel: 0.80 + Math.random() * 0.15, // 80-95% confidence
      topMovers: JSON.stringify([
        { name: 'Carnitas Tacos', predictedQuantity: Math.floor(tacoLibreForecast * 0.4), confidence: 0.92 },
        { name: 'Chicken Burrito', predictedQuantity: Math.floor(tacoLibreForecast * 0.3), confidence: 0.88 },
        { name: 'Guacamole & Chips', predictedQuantity: Math.floor(tacoLibreForecast * 0.25), confidence: 0.75 }
      ]),
      wasteAlerts: JSON.stringify(i === 1 ? [
        { ingredient: 'Cilantro', risk: 'medium', daysUntilExpiry: 3, suggestion: 'Prep extra salsa verde' }
      ] : []),
      weatherImpact: JSON.stringify({
        condition: i === 2 ? 'rain' : 'clear',
        temperatureF: Math.floor(Math.random() * 15) + 65,
        impact: i === 2 ? 'negative' : 'neutral',
        adjustment: i === 2 ? -8 : 0
      }),
      eventImpact: JSON.stringify([]),
    });
  }

  await prisma.dailyForecast.createMany({
    data: forecastEntries,
  });

  console.log('✅ Created daily forecasts (7 days)');

  console.log('🎉 Database seeded successfully!');
  console.log('\n📊 Summary:');
  console.log(`- Restaurants: 2`);
  console.log(`- Users: 3`);
  console.log(`- Brand Profiles: 2`);
  console.log(`- POS Integrations: 2`);
  console.log(`- Vendor Connections: 3`);
  console.log(`- Recipes: 3`);
  console.log(`- POS Data Entries: ${posDataEntries.length}`);
  console.log(`- Vendor Offers: 2`);
  console.log(`- Daily Forecasts: ${forecastEntries.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });