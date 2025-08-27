-- TableReserveDZ Sample Data (Fixed Encoding)
-- This file contains sample data for development and testing

-- Sample Users
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, role, is_verified) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'admin@tablereservedz.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', '+213123456789', 'admin', true),
('550e8400-e29b-41d4-a716-446655440002', 'owner@lepetitparis.dz', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Jean', 'Dubois', '+213123456790', 'restaurant_owner', true),
('550e8400-e29b-41d4-a716-446655440003', 'owner@casbah.dz', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Ahmed', 'Benzine', '+213123456791', 'restaurant_owner', true),
('550e8400-e29b-41d4-a716-446655440004', 'customer@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'John', 'Doe', '+213123456792', 'customer', true),
('550e8400-e29b-41d4-a716-446655440005', 'sarah@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Sarah', 'Smith', '+213123456793', 'customer', true);

-- Sample Restaurants
INSERT INTO restaurants (id, owner_id, name, description, cuisine_type, address, city, phone, email, website, average_rating, total_reviews, price_range, is_verified) VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'Le Petit Paris', 'Authentic French cuisine in the heart of Algiers. Experience the taste of Paris with our carefully crafted dishes and elegant atmosphere.', 'French', '123 Rue de la Paix, Hydra', 'Algiers', '+213123456790', 'contact@lepetitparis.dz', 'https://lepetitparis.dz', 4.5, 127, '$$$', true),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440003', 'Casbah Restaurant', 'Traditional Algerian cuisine with a modern twist. Enjoy authentic flavors in a beautiful setting overlooking the Mediterranean.', 'Algerian', '45 Boulevard de la Mer, Bab El Oued', 'Algiers', '+213123456791', 'info@casbah.dz', 'https://casbah.dz', 4.3, 89, '$$', true),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440002', 'La Piazza', 'Italian restaurant serving authentic pasta, pizza, and Mediterranean dishes in a cozy atmosphere.', 'Italian', '78 Avenue des Freres, El Biar', 'Algiers', '+213123456792', 'reservations@lapiazza.dz', 'https://lapiazza.dz', 4.1, 56, '$$', true);

-- Sample Operating Hours
INSERT INTO operating_hours (restaurant_id, day_of_week, open_time, close_time, is_closed) VALUES
-- Le Petit Paris
('660e8400-e29b-41d4-a716-446655440001', 0, '12:00', '23:00', false), -- Sunday
('660e8400-e29b-41d4-a716-446655440001', 1, '12:00', '23:00', false), -- Monday
('660e8400-e29b-41d4-a716-446655440001', 2, '12:00', '23:00', false), -- Tuesday
('660e8400-e29b-41d4-a716-446655440001', 3, '12:00', '23:00', false), -- Wednesday
('660e8400-e29b-41d4-a716-446655440001', 4, '12:00', '23:00', false), -- Thursday
('660e8400-e29b-41d4-a716-446655440001', 5, '12:00', '00:00', false), -- Friday
('660e8400-e29b-41d4-a716-446655440001', 6, '12:00', '00:00', false), -- Saturday

-- Casbah Restaurant
('660e8400-e29b-41d4-a716-446655440002', 0, '11:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440002', 1, '11:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440002', 2, '11:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440002', 3, '11:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440002', 4, '11:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440002', 5, '11:00', '23:00', false),
('660e8400-e29b-41d4-a716-446655440002', 6, '11:00', '23:00', false),

-- La Piazza
('660e8400-e29b-41d4-a716-446655440003', 0, '12:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440003', 1, '12:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440003', 2, '12:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440003', 3, '12:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440003', 4, '12:00', '22:00', false),
('660e8400-e29b-41d4-a716-446655440003', 5, '12:00', '23:00', false),
('660e8400-e29b-41d4-a716-446655440003', 6, '12:00', '23:00', false);

-- Sample Menu Categories
INSERT INTO menu_categories (id, restaurant_id, name, description, display_order) VALUES
-- Le Petit Paris Categories
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'Entrees', 'Starters and appetizers', 1),
('770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 'Plats Principaux', 'Main courses', 2),
('770e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440001', 'Desserts', 'Sweet endings', 3),
('770e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 'Boissons', 'Beverages', 4),

-- Casbah Restaurant Categories
('770e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440002', 'Entrees', 'Traditional starters', 1),
('770e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440002', 'Plats Traditionnels', 'Traditional main dishes', 2),
('770e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440002', 'Patisseries', 'Traditional pastries', 3),
('770e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440002', 'Thes et Cafes', 'Teas and coffees', 4),

-- La Piazza Categories
('770e8400-e29b-41d4-a716-446655440009', '660e8400-e29b-41d4-a716-446655440003', 'Antipasti', 'Italian starters', 1),
('770e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440003', 'Pasta', 'Fresh pasta dishes', 2),
('770e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440003', 'Pizza', 'Wood-fired pizzas', 3),
('770e8400-e29b-41d4-a716-446655440012', '660e8400-e29b-41d4-a716-446655440003', 'Dolci', 'Italian desserts', 4);

-- Sample Menu Items (Fixed version)
INSERT INTO menu_items (id, restaurant_id, category_id, name, description, price, is_vegetarian, is_available, preparation_time_minutes) VALUES
-- Le Petit Paris Menu Items
('880e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 'Escargots de Bourgogne', 'Traditional French snails in garlic butter', 2500.00, false, true, 15),
('880e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440001', 'Soupe a l''Oignon', 'Classic French onion soup with melted cheese', 1200.00, true, true, 20),
('880e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440002', 'Coq au Vin', 'Braised chicken in red wine with mushrooms', 3500.00, false, true, 45),
('880e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440002', 'Filet de Boeuf', 'Grilled beef tenderloin with red wine sauce', 4500.00, false, true, 25),
('880e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440003', 'Creme Brulee', 'Classic vanilla custard with caramelized sugar', 800.00, true, true, 10),
('880e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440001', '770e8400-e29b-41d4-a716-446655440004', 'Vin Rouge', 'House red wine', 1500.00, true, true, 5),

-- Casbah Restaurant Menu Items
('880e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440005', 'Harira', 'Traditional Moroccan soup', 800.00, true, true, 15),
('880e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440006', 'Couscous Royal', 'Couscous with lamb, chicken, and vegetables', 2800.00, false, true, 40),
('880e8400-e29b-41d4-a716-446655440009', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440006', 'Tajine de Poulet', 'Chicken tagine with preserved lemons', 2200.00, false, true, 35),
('880e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440007', 'Baklava', 'Traditional pastry with nuts and honey', 600.00, true, true, 5),
('880e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440002', '770e8400-e29b-41d4-a716-446655440008', 'The a la Menthe', 'Traditional mint tea', 300.00, true, true, 5),

-- La Piazza Menu Items
('880e8400-e29b-41d4-a716-446655440012', '660e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440009', 'Bruschetta', 'Toasted bread with tomatoes and basil', 900.00, true, true, 10),
('880e8400-e29b-41d4-a716-446655440013', '660e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440010', 'Spaghetti Carbonara', 'Pasta with eggs, cheese, and pancetta', 1800.00, false, true, 20),
('880e8400-e29b-41d4-a716-446655440014', '660e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440011', 'Pizza Margherita', 'Classic pizza with tomato and mozzarella', 1600.00, true, true, 15),
('880e8400-e29b-41d4-a716-446655440015', '660e8400-e29b-41d4-a716-446655440003', '770e8400-e29b-41d4-a716-446655440012', 'Tiramisu', 'Classic Italian dessert', 700.00, true, true, 5);

-- Sample Tables
INSERT INTO tables (id, restaurant_id, table_number, capacity, table_type) VALUES
-- Le Petit Paris Tables
('990e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'T1', 2, 'standard'),
('990e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 'T2', 4, 'standard'),
('990e8400-e29b-41d4-a716-446655440003', '660e8400-e29b-41d4-a716-446655440001', 'T3', 6, 'booth'),
('990e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 'T4', 2, 'outdoor'),

-- Casbah Restaurant Tables
('990e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440002', 'T1', 4, 'standard'),
('990e8400-e29b-41d4-a716-446655440006', '660e8400-e29b-41d4-a716-446655440002', 'T2', 6, 'booth'),
('990e8400-e29b-41d4-a716-446655440007', '660e8400-e29b-41d4-a716-446655440002', 'T3', 8, 'standard'),
('990e8400-e29b-41d4-a716-446655440008', '660e8400-e29b-41d4-a716-446655440002', 'T4', 2, 'outdoor'),

-- La Piazza Tables
('990e8400-e29b-41d4-a716-446655440009', '660e8400-e29b-41d4-a716-446655440003', 'T1', 2, 'standard'),
('990e8400-e29b-41d4-a716-446655440010', '660e8400-e29b-41d4-a716-446655440003', 'T2', 4, 'standard'),
('990e8400-e29b-41d4-a716-446655440011', '660e8400-e29b-41d4-a716-446655440003', 'T3', 6, 'booth');

-- Sample Reviews
INSERT INTO reviews (id, user_id, restaurant_id, rating, title, comment, is_verified_purchase) VALUES
('aa0e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440001', 5, 'Excellent French Cuisine', 'Amazing food and service! The escargots were perfect and the atmosphere was very elegant.', true),
('aa0e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440001', 4, 'Great Experience', 'Very good food, especially the Coq au Vin. Service was a bit slow but overall great experience.', true),
('aa0e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440004', '660e8400-e29b-41d4-a716-446655440002', 5, 'Authentic Algerian Food', 'Best couscous I have ever had! The traditional atmosphere is perfect.', true),
('aa0e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440005', '660e8400-e29b-41d4-a716-446655440003', 4, 'Good Italian Food', 'Nice pizza and pasta. The service was friendly and the prices are reasonable.', true);

-- Update restaurant ratings based on reviews
UPDATE restaurants 
SET average_rating = (
    SELECT AVG(rating)::DECIMAL(3,2) 
    FROM reviews 
    WHERE restaurant_id = restaurants.id
),
total_reviews = (
    SELECT COUNT(*) 
    FROM reviews 
    WHERE restaurant_id = restaurants.id
);
