package com.propmanagment.backend.controller;

import com.propmanagment.backend.dto.LoginRequest;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.Role;
import com.propmanagment.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // Remove the old registerUser endpoint as it's now handled in AuthController
    
    // Add POST mapping for creating users
    @PostMapping
    public User createUser(@RequestBody User user) {
        // Ensure the user has a valid role
        if (user.getRole() == null) {
            // If role is not set but userType is provided, use that
            if (user.getUserType() != null && !user.getUserType().isEmpty()) {
                try {
                    user.setRole(Role.valueOf(user.getUserType().toUpperCase()));
                } catch (IllegalArgumentException e) {
                    user.setRole(Role.RENTER); // Default to RENTER
                }
            } else {
                user.setRole(Role.RENTER); // Default to RENTER if no role is specified
            }
        }
        return userService.createUser(user);
    }
    
    // Add PUT mapping for updating user information
    @PutMapping("/{id}")
    public User updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        return userService.updateUser(id, userDetails);
    }
    
    // Add GET mapping for fetching user by ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id).orElse(null);
    }
}