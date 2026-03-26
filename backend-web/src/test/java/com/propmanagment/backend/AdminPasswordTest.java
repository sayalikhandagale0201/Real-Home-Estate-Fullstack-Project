package com.propmanagment.backend;

import com.propmanagment.backend.model.User;
import com.propmanagment.backend.repository.UserRepository;
import com.propmanagment.backend.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.Optional;

@SpringBootTest
public class AdminPasswordTest {

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Test
    public void testAdminPassword() {
        // Find admin user
        Optional<User> adminUser = userRepository.findByEmail("admin@gmail.com");
        
        if (adminUser.isPresent()) {
            User user = adminUser.get();
            System.out.println("Admin user found:");
            System.out.println("Email: " + user.getEmail());
            System.out.println("Password hash: " + user.getPassword());
            System.out.println("Role: " + user.getRole());
            
            // Test password verification
            String testPassword = "password123";
            boolean matches = passwordEncoder.matches(testPassword, user.getPassword());
            System.out.println("Password '" + testPassword + "' matches: " + matches);
            
            // Also test with userService
            boolean userServiceMatches = userService.verifyPassword(testPassword, user.getPassword());
            System.out.println("UserService verification: " + userServiceMatches);
        } else {
            System.out.println("Admin user not found!");
        }
    }
}