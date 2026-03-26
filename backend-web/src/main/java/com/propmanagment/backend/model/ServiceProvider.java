package com.propmanagment.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "service_providers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ServiceProvider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String email;
    private String phone;
    private String city;

    private int experience;         // years
    private boolean available = true;
    private double basePrice;

    @Enumerated(EnumType.STRING)
    private ServiceType serviceType; // Plumber/Electrician/etc.

    private String password;        // hashed password

    @ManyToOne
    @JoinColumn(name = "category_id")
    private ServiceCategory category;
}
