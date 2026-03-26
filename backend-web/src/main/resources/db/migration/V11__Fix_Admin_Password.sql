-- Fix admin user password hash
-- Password: admin123 (properly hashed with BCrypt)
UPDATE users 
SET password = '$2a$10$5pekEIzCL4Cei9ZsZo61teVCQJ3AZnZfjQwOxo8EwGxu2jZLp83xy' 
WHERE email = 'admin@gmail.com' AND role = 'ADMIN';