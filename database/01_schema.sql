-- FarmLink Normalized MySQL Database Schema
-- Supports UTF-8 (utf8mb4) for Tamil and English text.
-- Note: Raw audio recordings are NEVER stored in voice_sessions; only transcript, intent, and action status.

CREATE DATABASE IF NOT EXISTS farmlink_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE farmlink_db;

-- 1. Core Users Table (Role-Based Access)
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(150) NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  role ENUM('FARMER', 'VILLAGE_ASSISTANT', 'CONSUMER', 'RETAILER', 'ADMIN') NOT NULL,
  preferred_language VARCHAR(10) NOT NULL DEFAULT 'ta',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 2. Village Assistant Profiles
CREATE TABLE IF NOT EXISTS assistant_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  assistant_code VARCHAR(40) NOT NULL UNIQUE,
  assigned_village VARCHAR(120) NOT NULL,
  assigned_district VARCHAR(120) NOT NULL,
  verified_by_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_assistant_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_assistant_district (assigned_district)
) ENGINE=InnoDB;

-- 3. Farmer Profiles (supports farmers without smartphones via assistant consent registration)
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  village VARCHAR(120) NOT NULL,
  taluk VARCHAR(120) NULL,
  district VARCHAR(120) NOT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'Tamil Nadu',
  primary_crops VARCHAR(255) NULL,
  has_smartphone BOOLEAN NOT NULL DEFAULT FALSE,
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_recorded_at TIMESTAMP NULL,
  registered_by_assistant_id BIGINT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_farmer_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_farmer_assistant FOREIGN KEY (registered_by_assistant_id) REFERENCES assistant_profiles(id) ON DELETE SET NULL,
  INDEX idx_farmer_district (district)
) ENGINE=InnoDB;

-- 4. Product Categories
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name_en VARCHAR(80) NOT NULL UNIQUE,
  name_ta VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Products / Farm Listings
CREATE TABLE IF NOT EXISTS products (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  farmer_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  name_en VARCHAR(120) NOT NULL,
  name_ta VARCHAR(120) NULL,
  variety VARCHAR(120) NULL,
  quantity DECIMAL(12, 2) NOT NULL,
  unit VARCHAR(30) NOT NULL DEFAULT 'kg',
  expected_price_per_unit DECIMAL(10, 2) NOT NULL,
  location_village VARCHAR(120) NULL,
  location_district VARCHAR(120) NOT NULL,
  availability_status ENUM('AVAILABLE', 'LOW_STOCK', 'SOLD_OUT', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
  listing_source ENUM('FARMER_WEB', 'TAMIL_VOICE', 'VILLAGE_ASSISTANT') NOT NULL DEFAULT 'FARMER_WEB',
  created_by_assistant_id BIGINT NULL,
  updated_by_assistant_id BIGINT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_product_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
  CONSTRAINT fk_product_created_assistant FOREIGN KEY (created_by_assistant_id) REFERENCES assistant_profiles(id) ON DELETE SET NULL,
  CONSTRAINT fk_product_updated_assistant FOREIGN KEY (updated_by_assistant_id) REFERENCES assistant_profiles(id) ON DELETE SET NULL,
  INDEX idx_products_status_district (availability_status, location_district),
  INDEX idx_products_name_en (name_en)
) ENGINE=InnoDB;

-- 6. Marketplace Orders
CREATE TABLE IF NOT EXISTS orders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  buyer_user_id BIGINT NOT NULL,
  buyer_type ENUM('CONSUMER', 'RETAILER') NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  delivery_address VARCHAR(300) NOT NULL,
  delivery_district VARCHAR(120) NOT NULL,
  order_status ENUM('PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  notes VARCHAR(300) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_order_buyer FOREIGN KEY (buyer_user_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_orders_buyer_status (buyer_user_id, order_status)
) ENGINE=InnoDB;

-- 7. Order Line Items
CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  farmer_id BIGINT NOT NULL,
  quantity DECIMAL(12, 2) NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  subtotal DECIMAL(12, 2) NOT NULL,
  CONSTRAINT fk_order_item_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_item_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT,
  CONSTRAINT fk_order_item_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE RESTRICT,
  INDEX idx_order_items_farmer (farmer_id)
) ENGINE=InnoDB;

-- 8. Historical Agricultural Market Prices (for AI & Baseline Recommendations)
CREATE TABLE IF NOT EXISTS market_prices (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  commodity_en VARCHAR(120) NOT NULL,
  commodity_ta VARCHAR(120) NULL,
  variety VARCHAR(120) NULL,
  market_name VARCHAR(150) NOT NULL,
  district VARCHAR(120) NOT NULL,
  state VARCHAR(80) NOT NULL DEFAULT 'Tamil Nadu',
  price_date DATE NOT NULL,
  min_price DECIMAL(10, 2) NULL,
  max_price DECIMAL(10, 2) NULL,
  modal_price DECIMAL(10, 2) NOT NULL,
  unit VARCHAR(30) NOT NULL DEFAULT 'kg',
  source_name VARCHAR(150) NOT NULL,
  verification_status ENUM('VERIFIED', 'ESTIMATED', 'UNAVAILABLE') NOT NULL DEFAULT 'VERIFIED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_market_prices_lookup (commodity_en, district, price_date)
) ENGINE=InnoDB;

-- 9. Supply Chain Price Transparency Observations
CREATE TABLE IF NOT EXISTS price_observations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT NULL,
  commodity_en VARCHAR(120) NOT NULL,
  variety VARCHAR(120) NULL,
  district VARCHAR(120) NOT NULL,
  observation_date DATE NOT NULL,
  farmer_selling_price DECIMAL(10, 2) NULL,
  wholesale_price DECIMAL(10, 2) NULL,
  retail_price DECIMAL(10, 2) NULL,
  unit VARCHAR(30) NOT NULL DEFAULT 'kg',
  farmer_price_status ENUM('VERIFIED', 'ESTIMATED', 'UNAVAILABLE') NOT NULL DEFAULT 'UNAVAILABLE',
  wholesale_price_status ENUM('VERIFIED', 'ESTIMATED', 'UNAVAILABLE') NOT NULL DEFAULT 'UNAVAILABLE',
  retail_price_status ENUM('VERIFIED', 'ESTIMATED', 'UNAVAILABLE') NOT NULL DEFAULT 'UNAVAILABLE',
  source_name VARCHAR(150) NOT NULL,
  notes VARCHAR(300) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_observation_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  INDEX idx_price_obs_commodity_date (commodity_en, district, observation_date)
) ENGINE=InnoDB;

-- 10. Tamil Voice Assistant Sessions (Text Transcript & Intent Only; No Raw Audio)
CREATE TABLE IF NOT EXISTS voice_sessions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  language_code VARCHAR(15) NOT NULL DEFAULT 'ta-IN',
  transcript_text TEXT NOT NULL,
  detected_intent VARCHAR(60) NULL,
  extracted_commodity VARCHAR(120) NULL,
  extracted_quantity DECIMAL(12, 2) NULL,
  extracted_unit VARCHAR(30) NULL,
  extracted_price DECIMAL(10, 2) NULL,
  action_status ENUM('PARSED', 'AWAITING_CONFIRMATION', 'CONFIRMED_SAVED', 'CANCELLED', 'FAILED') NOT NULL DEFAULT 'PARSED',
  created_product_id BIGINT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_voice_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_voice_product FOREIGN KEY (created_product_id) REFERENCES products(id) ON DELETE SET NULL,
  INDEX idx_voice_user_date (user_id, created_at)
) ENGINE=InnoDB;

-- 11. User Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(50) NOT NULL DEFAULT 'SYSTEM',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notifications_user_read (user_id, is_read)
) ENGINE=InnoDB;

-- 12. Village Assistant Audit Log
CREATE TABLE IF NOT EXISTS assistant_actions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  assistant_id BIGINT NOT NULL,
  farmer_id BIGINT NOT NULL,
  product_id BIGINT NULL,
  action_type ENUM('REGISTER_FARMER', 'CREATE_LISTING', 'UPDATE_LISTING', 'UPDATE_AVAILABILITY') NOT NULL,
  action_summary VARCHAR(300) NOT NULL,
  performed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_action_assistant FOREIGN KEY (assistant_id) REFERENCES assistant_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_action_farmer FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  CONSTRAINT fk_action_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  INDEX idx_assistant_actions_time (assistant_id, performed_at)
) ENGINE=InnoDB;
