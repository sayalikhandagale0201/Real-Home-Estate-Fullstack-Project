package com.propmanagment.backend.controller;

import com.propmanagment.backend.dto.LoginRequest;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.PasswordResetToken;
import com.propmanagment.backend.model.OtpCode;
import com.propmanagment.backend.model.Role;
import com.propmanagment.backend.service.UserService;
import com.propmanagment.backend.config.JwtUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {
    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private UserService userService;
    
    @Autowired
    private AuthenticationManager authenticationManager;
    
    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Check if user already exists
            if (userService.existsByEmail(user.getEmail())) {
                response.put("success", false);
                response.put("message", "Email already registered");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Register the user
            User registeredUser = userService.createUser(user);
            
            // Create user data map, handling potential null values
            Map<String, Object> userData = new HashMap<>();
            userData.put("id", registeredUser.getId());
            userData.put("name", registeredUser.getName() != null ? registeredUser.getName() : "");
            userData.put("email", registeredUser.getEmail() != null ? registeredUser.getEmail() : "");
            userData.put("phone", registeredUser.getPhone() != null ? registeredUser.getPhone() : "");
            userData.put("role", registeredUser.getRole() != null ? registeredUser.getRole() : Role.RENTER);
            
            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("user", userData);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Registration error: ", e);
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        String email = loginRequest.getEmail();
        String password = loginRequest.getPassword();

        // Validate input
        if (email == null || password == null) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Email and password are required");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            logger.info("Login attempt for email: {}", email);
            logger.info("Raw password: '{}'", password);
            logger.info("Raw password bytes: {}", java.util.Arrays.toString(password.getBytes()));
            
            // Get user from database
            Optional<User> userOptional = userService.findByEmail(email);
            if (userOptional.isEmpty()) {
                logger.info("User not found for email: {}", email);
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return ResponseEntity.status(401).body(response);
            }
            
            User user = userOptional.get();
            logger.info("User found: {}", user.getEmail());
            logger.info("Stored password: '{}'", user.getPassword());
            logger.info("Stored password bytes: {}", java.util.Arrays.toString(user.getPassword().getBytes()));
            
            // Verify password
            logger.info("Login attempt for email: {}", email);
            logger.info("Raw password: '{}'", password);
            logger.info("Raw password bytes: {}", java.util.Arrays.toString(password.getBytes()));
            logger.info("User found: {}", user.getEmail());
            logger.info("Stored password: '{}'", user.getPassword());
            logger.info("Stored password bytes: {}", java.util.Arrays.toString(user.getPassword().getBytes()));
            
            logger.info("Verifying password for user: {}", user.getEmail());
            logger.info("Raw password length: {}", password != null ? password.length() : 0);
            logger.info("Stored password length: {}", user.getPassword() != null ? user.getPassword().length() : 0);
            logger.info("Stored password hash: {}", user.getPassword());
            
            boolean passwordMatch = userService.verifyPassword(password, user.getPassword());
            logger.info("Password match result: {}", passwordMatch);
            
            // Let's also try a direct comparison with the known good hash
            String knownGoodHash = "$2a$10$8K1p/a0dhrxiowP.dnkgNORTWgdEDHn5L2/xjpEWuC.QQv4rKO9jO";
            boolean directMatch = userService.verifyPassword("password123", knownGoodHash);
            logger.info("Direct match with known good hash: {}", directMatch);
            
            if (!passwordMatch) {
                logger.info("Invalid password for email: {}", email);
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "Invalid email or password");
                return ResponseEntity.status(401).body(response);
            }
            
            logger.info("Password verified for email: {}", email);
            
            // Authenticate user with Spring Security
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password)
            );
            
            // Set authentication in security context
            SecurityContextHolder.getContext().setAuthentication(authentication);
            
            // Generate JWT token using the authenticated user
            UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .authorities(java.util.Collections.singletonList(
                    new org.springframework.security.core.authority.SimpleGrantedAuthority("ROLE_" + user.getRole().name())))
                .build();
            String token = jwtUtil.generateToken(userDetails);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Login successful");
            response.put("token", token);
            response.put("user", Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "phone", user.getPhone(),
                "role", user.getRole()
            ));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Login error for email: " + email, e);
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(response);
        }
    }
    
    @PostMapping("/forgot-password")
    @Transactional
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        
        logger.info("Forgot password request received for email: {}", email);
        
        Map<String, Object> response = new HashMap<>();
        
        if (email == null || email.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Find user by email
        Optional<User> userOptional = userService.findByEmail(email);
        
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            logger.info("User found for email: {}", email);
            
            // Create OTP code and send email
            userService.createOtpCode(user);
            logger.info("OTP code created and email sent for: {}", email);
        } else {
            logger.info("No user found for email: {}", email);
        }
        
        // Always return success to prevent email enumeration attacks
        response.put("success", true);
        response.put("message", "If your email exists in our system, you will receive a 4-digit OTP code shortly.");
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otpCode = request.get("otp");
        
        Map<String, Object> response = new HashMap<>();
        
        if (email == null || email.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (otpCode == null || otpCode.isEmpty()) {
            response.put("success", false);
            response.put("message", "OTP code is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Validate OTP
        Optional<OtpCode> otpOptional = userService.validateOtpCode(email, otpCode);
        
        if (otpOptional.isPresent()) {
            OtpCode otp = otpOptional.get();
            
            // Mark OTP as used
            userService.markOtpAsUsed(otp);
            
            response.put("success", true);
            response.put("message", "OTP verified successfully. You can now reset your password.");
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Invalid or expired OTP code");
            return ResponseEntity.badRequest().body(response);
        }
    }
    
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");
        String confirmPassword = request.get("confirmPassword");
        
        Map<String, Object> response = new HashMap<>();
        
        // Validate input
        if (email == null || email.isEmpty()) {
            response.put("success", false);
            response.put("message", "Email is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password == null || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "Password is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password.length() < 8) {
            response.put("success", false);
            response.put("message", "Password must be at least 8 characters long");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (!password.equals(confirmPassword)) {
            response.put("success", false);
            response.put("message", "Passwords do not match");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Find user by email
        Optional<User> userOptional = userService.findByEmail(email);
        
        if (userOptional.isEmpty()) {
            response.put("success", false);
            response.put("message", "User not found");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Change password
        User user = userOptional.get();
        userService.changeUserPassword(user, password);
        
        response.put("success", true);
        response.put("message", "Password successfully reset. You can now login with your new password.");
        return ResponseEntity.ok(response);
    }
    
    // Keep the old endpoint for backward compatibility
    @PostMapping("/reset-password-old")
    public ResponseEntity<Map<String, Object>> resetPasswordOld(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String password = request.get("password");
        String confirmPassword = request.get("confirmPassword");
        
        Map<String, Object> response = new HashMap<>();
        
        // Validate input
        if (token == null || token.isEmpty()) {
            response.put("success", false);
            response.put("message", "Token is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password == null || password.isEmpty()) {
            response.put("success", false);
            response.put("message", "Password is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (password.length() < 8) {
            response.put("success", false);
            response.put("message", "Password must be at least 8 characters long");
            return ResponseEntity.badRequest().body(response);
        }
        
        if (!password.equals(confirmPassword)) {
            response.put("success", false);
            response.put("message", "Passwords do not match");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Validate token
        Optional<PasswordResetToken> resetTokenOptional = userService.validatePasswordResetToken(token);
        
        if (resetTokenOptional.isEmpty()) {
            response.put("success", false);
            response.put("message", "Invalid or expired token");
            return ResponseEntity.badRequest().body(response);
        }
        
        // Change password
        PasswordResetToken resetToken = resetTokenOptional.get();
        userService.changeUserPassword(resetToken.getUser(), password);
        
        response.put("success", true);
        response.put("message", "Password successfully reset. You can now login with your new password.");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/validate-token")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestParam String token) {
        Map<String, Object> response = new HashMap<>();
        
        if (token == null || token.isEmpty()) {
            response.put("success", false);
            response.put("message", "Token is required");
            return ResponseEntity.badRequest().body(response);
        }
        
        Optional<PasswordResetToken> resetTokenOptional = userService.validatePasswordResetToken(token);
        
        if (resetTokenOptional.isPresent()) {
            response.put("success", true);
            response.put("message", "Token is valid");
            response.put("email", resetTokenOptional.get().getUser().getEmail());
            return ResponseEntity.ok(response);
        } else {
            response.put("success", false);
            response.put("message", "Invalid or expired token");
            return ResponseEntity.badRequest().body(response);
        }
    }
}