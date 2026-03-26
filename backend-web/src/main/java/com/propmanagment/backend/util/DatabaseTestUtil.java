package com.propmanagment.backend.util;

import com.propmanagment.backend.model.User;
import com.propmanagment.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DatabaseTestUtil {

    @Autowired
    private UserRepository userRepository;

    public void testDatabaseConnection() {
        try {
            System.out.println("Testing database connection...");
            long userCount = userRepository.count();
            System.out.println("Total users in database: " + userCount);
            
            List<User> users = userRepository.findAll();
            System.out.println("Sample users:");
            for (User user : users) {
                System.out.println("  ID: " + user.getId() + ", Email: " + user.getEmail() + ", Name: " + user.getName() + ", Role: " + user.getRole());
            }
        } catch (Exception e) {
            System.err.println("Database connection test failed: " + e.getMessage());
            e.printStackTrace();
        }
    }
}