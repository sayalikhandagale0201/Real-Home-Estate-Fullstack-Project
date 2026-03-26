package com.propmanagment.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
    private String email;

    private String phone;
    private String password;
    private String userType; // renter / owner
    
    @Enumerated(EnumType.STRING)
    private Role role;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        // Set role based on userType if role is not explicitly set
        if (role == null && userType != null) {
            try {
                role = Role.valueOf(userType.toUpperCase());
            } catch (IllegalArgumentException e) {
                role = Role.RENTER; // Default to RENTER
            }
        }
        // If both are null, default to RENTER
        if (role == null) {
            role = Role.RENTER;
        }
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Custom setter to handle string to enum conversion
    public void setRole(String role) {
        if (role != null) {
            try {
                this.role = Role.valueOf(role.toUpperCase());
            } catch (IllegalArgumentException e) {
                this.role = Role.RENTER; // Default to RENTER
            }
        }
    }
    
    // Getter and setter for role
    public Role getRole() {
        return role;
    }
    
    public void setRole(Role role) {
        this.role = role;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}