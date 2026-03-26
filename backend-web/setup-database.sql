-- Create the propmanagement database if it doesn't exist
CREATE DATABASE propmanagement;

-- Connect to the propmanagement database
\c propmanagement;

-- Create a test user
INSERT INTO users (email, name, password, phone, role, user_type, created_at, updated_at) 
VALUES ('admin@example.com', 'Admin User', '$2a$10$8K1p/a0dhrxiowP.dnkgNORTWgdEDHn5L2/xjpEWuC.QQv4rKO9jO', '1234567890', 'ADMIN', 'admin', NOW(), NOW());

INSERT INTO users (email, name, password, phone, role, user_type, created_at, updated_at) 
VALUES ('owner@example.com', 'Owner User', '$2a$10$8K1p/a0dhrxiowP.dnkgNORTWgdEDHn5L2/xjpEWuC.QQv4rKO9jO', '1234567891', 'OWNER', 'owner', NOW(), NOW());

INSERT INTO users (email, name, password, phone, role, user_type, created_at, updated_at) 
VALUES ('renter@example.com', 'Renter User', '$2a$10$8K1p/a0dhrxiowP.dnkgNORTWgdEDHn5L2/xjpEWuC.QQv4rKO9jO', '1234567892', 'RENTER', 'renter', NOW(), NOW());

-- The password above is the bcrypt hash of "password123"