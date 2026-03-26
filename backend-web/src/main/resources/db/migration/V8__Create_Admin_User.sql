-- Create admin user with ADMIN role
-- Password: admin123 (hashed with BCrypt)
INSERT INTO users (name, email, password, phone, role) 
VALUES ('Admin User', 'admin@gmail.com', '$2a$10$5pekEIzCL4Cei9ZsZo61teVCQJ3AZnZfjQwOxo8EwGxu2jZLp83xy', NULL, 'ADMIN')
ON CONFLICT (email) DO NOTHING;