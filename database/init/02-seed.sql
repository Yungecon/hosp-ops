-- IOT Database Seed Data
-- This script inserts sample data for development and testing

-- Insert sample restaurant
INSERT INTO restaurants (id, name, address, city, state, zip_code, latitude, longitude) VALUES
(
    '550e8400-e29b-41d4-a716-446655440000',
    'The Local Bistro',
    '123 Main Street',
    'San Francisco',
    'CA',
    '94102',
    37.7749,
    -122.4194
);

-- Insert brand profile for the sample restaurant
INSERT INTO brand_profiles (
    restaurant_id,
    cuisine_types,
    dietary_restrictions,
    price_range_min,
    price_range_max,
    price_range_currency
) VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    ARRAY['American', 'Farm-to-Table'],
    ARRAY['Vegetarian Options', 'Gluten-Free Options'],
    15.00,
    35.00,
    'USD'
);

-- Insert sample user (owner)
INSERT INTO users (
    id,
    email,
    password_hash,
    restaurant_id,
    role,
    first_name,
    last_name
) VALUES (
    '660e8400-e29b-41d4-a716-446655440000',
    'owner@localbistro.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: 'password'
    '550e8400-e29b-41d4-a716-446655440000',
    'owner',
    'John',
    'Smith'
);

-- Insert sample POS integration
INSERT INTO pos_integrations (
    restaurant_id,
    provider,
    status
) VALUES (
    '550e8400-e29b-41d4-a716-446655440000',
    'Square',
    'inactive'
);

-- Insert sample vendor connections
INSERT INTO vendor_connections (
    restaurant_id,
    vendor_name,
    connection_type,
    status
) VALUES 
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Fresh Foods Distributor',
    'email',
    'active'
),
(
    '550e8400-e29b-41d4-a716-446655440000',
    'Local Organic Farms',
    'email',
    'active'
);