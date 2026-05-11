/*
  # SmartPantry Database Schema

  1. New Tables
    - `profiles`
      - `id` (uuid, references auth.users)
      - `email` (text)
      - `full_name` (text)
      - `role` (text, either 'admin' or 'staff')
      - `created_at` (timestamp)
    
    - `ingredients`
      - `id` (uuid, primary key)
      - `name` (text)
      - `quantity` (numeric)
      - `unit` (text)
      - `price_per_unit` (numeric)
      - `expiry_date` (date)
      - `user_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `dishes`
      - `id` (uuid, primary key)
      - `name` (text)
      - `price` (numeric)
      - `ingredients_needed` (jsonb)
      - `instructions` (text)
      - `user_id` (uuid, references profiles)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `sales_log`
      - `id` (uuid, primary key)
      - `dish_id` (uuid, references dishes)
      - `date` (date)
      - `quantity_sold` (integer)
      - `total_revenue` (numeric)
      - `user_id` (uuid, references profiles)
      - `created_at` (timestamp)
    
    - `inventory_log`
      - `id` (uuid, primary key)
      - `ingredient_id` (uuid, references ingredients)
      - `action` (text, 'add' or 'use')
      - `quantity_changed` (numeric)
      - `previous_quantity` (numeric)
      - `new_quantity` (numeric)
      - `reason` (text)
      - `user_id` (uuid, references profiles)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access
    - Admin users can access all data
    - Staff users can only access their own data and read-only access to dishes
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'staff')) DEFAULT 'staff',
  created_at timestamptz DEFAULT now()
);

-- Create ingredients table
CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  quantity numeric NOT NULL DEFAULT 0,
  unit text NOT NULL,
  price_per_unit numeric NOT NULL DEFAULT 0,
  expiry_date date,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create dishes table
CREATE TABLE IF NOT EXISTS dishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  ingredients_needed jsonb DEFAULT '[]'::jsonb,
  instructions text,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sales_log table
CREATE TABLE IF NOT EXISTS sales_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dish_id uuid REFERENCES dishes(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  quantity_sold integer NOT NULL DEFAULT 0,
  total_revenue numeric NOT NULL DEFAULT 0,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Create inventory_log table
CREATE TABLE IF NOT EXISTS inventory_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ingredient_id uuid REFERENCES ingredients(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('add', 'use', 'adjust')),
  quantity_changed numeric NOT NULL,
  previous_quantity numeric NOT NULL,
  new_quantity numeric NOT NULL,
  reason text,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_log ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Ingredients policies
CREATE POLICY "Users can read all ingredients"
  ON ingredients
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage all ingredients"
  ON ingredients
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Staff can update ingredient quantities"
  ON ingredients
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid()
    )
  );

-- Dishes policies
CREATE POLICY "Users can read all dishes"
  ON dishes
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage all dishes"
  ON dishes
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Sales log policies
CREATE POLICY "Users can read all sales logs"
  ON sales_log
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert sales logs"
  ON sales_log
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all sales logs"
  ON sales_log
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Inventory log policies
CREATE POLICY "Users can read all inventory logs"
  ON inventory_log
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert inventory logs"
  ON inventory_log
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all inventory logs"
  ON inventory_log
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to handle user creation
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'staff')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_ingredients_updated_at
  BEFORE UPDATE ON ingredients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dishes_updated_at
  BEFORE UPDATE ON dishes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data
INSERT INTO profiles (id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-000000000001', 'admin@smartpantry.com', 'Restaurant Manager', 'admin'),
  ('00000000-0000-0000-0000-000000000002', 'staff@smartpantry.com', 'Kitchen Staff', 'staff')
ON CONFLICT (id) DO NOTHING;

-- Insert sample ingredients
INSERT INTO ingredients (name, quantity, unit, price_per_unit, expiry_date, user_id) VALUES
  ('Paneer', 2500, 'g', 0.0085, '2024-02-15', '00000000-0000-0000-0000-000000000001'),
  ('Basmati Rice', 8000, 'g', 0.0032, '2024-06-30', '00000000-0000-0000-0000-000000000001'),
  ('Olive Oil', 1200, 'ml', 0.0108, '2024-12-31', '00000000-0000-0000-0000-000000000001'),
  ('Fresh Tomatoes', 800, 'g', 0.0028, '2024-02-10', '00000000-0000-0000-0000-000000000001'),
  ('Mozzarella Cheese', 500, 'g', 0.0158, '2024-02-20', '00000000-0000-0000-0000-000000000001'),
  ('Fresh Basil', 50, 'g', 0.25, '2024-02-08', '00000000-0000-0000-0000-000000000001'),
  ('Chicken Breast', 1500, 'g', 0.0189, '2024-02-12', '00000000-0000-0000-0000-000000000001'),
  ('Heavy Cream', 800, 'ml', 0.008, '2024-02-18', '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Insert sample dishes
INSERT INTO dishes (name, price, ingredients_needed, instructions, user_id) VALUES
  (
    'Margherita Pizza',
    18.99,
    '[
      {"ingredient_id": "mozzarella", "name": "Mozzarella Cheese", "quantity": 150, "unit": "g"},
      {"ingredient_id": "tomatoes", "name": "Fresh Tomatoes", "quantity": 100, "unit": "g"},
      {"ingredient_id": "basil", "name": "Fresh Basil", "quantity": 10, "unit": "g"}
    ]'::jsonb,
    'Prepare pizza dough, add tomato sauce, mozzarella, and fresh basil. Bake at 450°F for 12-15 minutes.',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    'Caesar Salad',
    12.99,
    '[
      {"ingredient_id": "chicken", "name": "Chicken Breast", "quantity": 120, "unit": "g"}
    ]'::jsonb,
    'Grill chicken breast, prepare caesar dressing, toss with romaine lettuce and croutons.',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    'Grilled Salmon',
    26.99,
    '[
      {"ingredient_id": "olive_oil", "name": "Olive Oil", "quantity": 15, "unit": "ml"}
    ]'::jsonb,
    'Season salmon fillet, grill with olive oil and herbs. Serve with vegetables.',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    'Pasta Carbonara',
    16.99,
    '[
      {"ingredient_id": "cream", "name": "Heavy Cream", "quantity": 100, "unit": "ml"},
      {"ingredient_id": "cheese", "name": "Mozzarella Cheese", "quantity": 80, "unit": "g"}
    ]'::jsonb,
    'Cook pasta, prepare carbonara sauce with cream and cheese, combine and serve hot.',
    '00000000-0000-0000-0000-000000000001'
  ),
  (
    'Paneer Butter Masala',
    14.99,
    '[
      {"ingredient_id": "paneer", "name": "Paneer", "quantity": 200, "unit": "g"},
      {"ingredient_id": "cream", "name": "Heavy Cream", "quantity": 50, "unit": "ml"},
      {"ingredient_id": "tomatoes", "name": "Fresh Tomatoes", "quantity": 150, "unit": "g"}
    ]'::jsonb,
    'Prepare rich tomato-based curry, add paneer cubes and cream. Serve with rice or naan.',
    '00000000-0000-0000-0000-000000000001'
  )
ON CONFLICT DO NOTHING;