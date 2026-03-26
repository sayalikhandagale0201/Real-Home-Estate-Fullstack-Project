package com.propmanagment.backend.controller;

import com.propmanagment.backend.model.Payment;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.Role;
import com.propmanagment.backend.service.PaymentService;
import com.propmanagment.backend.service.UserService;
import com.propmanagment.backend.util.SecurityUtil;
import com.propmanagment.backend.dto.PaymentDTO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/payments")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminPaymentController {
    
    @Autowired
    private PaymentService paymentService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private SecurityUtil securityUtil;
    
    // Get all payments (admin access only)
    @GetMapping
    public ResponseEntity<?> getAllPayments() {
        try {
            // Get current user from security context
            Optional<User> userOptional = securityUtil.getCurrentUser();
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest().body("User not found");
            }
            
            User user = userOptional.get();
            // Only admins can view all payments
            if (user.getRole() != Role.ADMIN) {
                return ResponseEntity.badRequest().body("Only admins can view all payments");
            }
            
            List<Payment> payments = paymentService.getAllPayments();
            // Convert entities to DTOs
            List<PaymentDTO> paymentDTOs = payments.stream()
                .map(paymentService::convertToDTO)
                .collect(Collectors.toList());
            return ResponseEntity.ok(paymentDTOs);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // Get payment by ID (admin access only)
    @GetMapping("/{id}")
    public ResponseEntity<?> getPaymentById(@PathVariable Long id) {
        try {
            // Get current user from security context
            Optional<User> userOptional = securityUtil.getCurrentUser();
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest().body("User not found");
            }
            
            User user = userOptional.get();
            // Only admins can view payment details
            if (user.getRole() != Role.ADMIN) {
                return ResponseEntity.badRequest().body("Only admins can view payment details");
            }
            
            Payment payment = paymentService.getPaymentById(id);
            if (payment == null) {
                return ResponseEntity.badRequest().body("Payment not found");
            }
            // Convert entity to DTO
            PaymentDTO paymentDTO = paymentService.convertToDTO(payment);
            return ResponseEntity.ok(paymentDTO);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // Refund a payment (admin access only)
    @PostMapping("/{id}/refund")
    public ResponseEntity<?> refundPayment(@PathVariable Long id) {
        try {
            // Get current user from security context
            Optional<User> userOptional = securityUtil.getCurrentUser();
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest().body("User not found");
            }
            
            User user = userOptional.get();
            // Only admins can refund payments
            if (user.getRole() != Role.ADMIN) {
                return ResponseEntity.badRequest().body("Only admins can refund payments");
            }
            
            boolean refunded = paymentService.refundPayment(id);
            if (refunded) {
                return ResponseEntity.ok("Payment refunded successfully");
            } else {
                return ResponseEntity.badRequest().body("Failed to refund payment");
            }
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    // Delete a payment (admin access only)
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePayment(@PathVariable Long id) {
        try {
            // Get current user from security context
            Optional<User> userOptional = securityUtil.getCurrentUser();
            if (!userOptional.isPresent()) {
                return ResponseEntity.badRequest().body("User not found");
            }
            
            User user = userOptional.get();
            // Only admins can delete payments
            if (user.getRole() != Role.ADMIN) {
                return ResponseEntity.badRequest().body("Only admins can delete payments");
            }
            
            paymentService.deletePayment(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}