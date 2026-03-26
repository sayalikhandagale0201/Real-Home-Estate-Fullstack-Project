package com.propmanagment.backend.controller;

import com.propmanagment.backend.model.User;
import com.propmanagment.backend.repository.UserRepository;
import com.propmanagment.backend.service.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/debug")
public class DebugController {
    private static final Logger logger = LoggerFactory.getLogger(DebugController.class);

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private UserService userService;

    @GetMapping("/admin-password")
    public Map<String, Object> getAdminPasswordInfo() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<User> adminUser = userRepository.findByEmail("admin@gmail.com");
            
            if (adminUser.isPresent()) {
                User user = adminUser.get();
                String passwordHash = user.getPassword();
                
                response.put("success", true);
                response.put("email", user.getEmail());
                response.put("passwordHash", passwordHash);
                response.put("role", user.getRole());
                
                // Test password verification
                String testPassword = "password123";
                boolean matches = userService.verifyPassword(testPassword, passwordHash);
                
                response.put("testPassword", testPassword);
                response.put("passwordMatches", matches);
                
                logger.info("Admin password check - Hash: {}, Matches: {}", passwordHash, matches);
                
                // Let's also test with a newly encoded password
                String newEncoded = userService.encodePassword(testPassword);
                boolean newMatches = userService.verifyPassword(testPassword, newEncoded);
                
                response.put("newEncodedPassword", newEncoded);
                response.put("newPasswordMatches", newMatches);
                
                // Test with the known good hash directly
                String knownGoodHash = "$2a$10$8K1p/a0dhrxiowP.dnkgNORTWgdEDHn5L2/xjpEWuC.QQv4rKO9jO";
                boolean knownGoodMatches = userService.verifyPassword(testPassword, knownGoodHash);
                
                response.put("knownGoodHash", knownGoodHash);
                response.put("knownGoodMatches", knownGoodMatches);
                
                logger.info("New encoded: {}, New matches: {}, Known good matches: {}", 
                    newEncoded, newMatches, knownGoodMatches);
            } else {
                response.put("success", false);
                response.put("message", "Admin user not found");
            }
        } catch (Exception e) {
            logger.error("Error checking admin password", e);
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        
        return response;
    }
    
    @GetMapping("/reset-admin-password")
    public Map<String, Object> resetAdminPassword() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Optional<User> adminUser = userRepository.findByEmail("admin@gmail.com");
            
            if (adminUser.isPresent()) {
                User user = adminUser.get();
                String newPassword = "password123";
                
                // Change the password using the userService method
                userService.changeUserPassword(user, newPassword);
                
                response.put("success", true);
                response.put("message", "Admin password reset successfully");
                
                // Verify the new password
                Optional<User> updatedUser = userRepository.findByEmail("admin@gmail.com");
                if (updatedUser.isPresent()) {
                    User updated = updatedUser.get();
                    boolean matches = userService.verifyPassword(newPassword, updated.getPassword());
                    response.put("verification", matches);
                    response.put("newHash", updated.getPassword());
                }
            } else {
                response.put("success", false);
                response.put("message", "Admin user not found");
            }
        } catch (Exception e) {
            logger.error("Error resetting admin password", e);
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
        }
        
        return response;
    }
}