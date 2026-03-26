-- Update admin user password to the correct BCrypt hash for "admin123"
UPDATE users 
SET password = '$2a$10$5pekEIzCL4Cei9ZsZo61teVCQJ3AZnZfjQwOxo8EwGxu2jZLp83xy' 
WHERE email = 'admin@gmail.com' AND role = 'ADMIN';

-- Verify the update
SELECT id, email, password, role FROM users WHERE email = 'admin@gmail.com';