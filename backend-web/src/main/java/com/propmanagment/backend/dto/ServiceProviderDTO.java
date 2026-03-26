package com.propmanagment.backend.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ServiceProviderDTO {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String city;
    private int experience;
    private boolean available;
    private double basePrice;

    // Category info
    private Long categoryId;
    private String categoryTitle;

    // Optional extra info
    private String serviceType; // "Plumber", "Electrician", etc.
    private String password;    // only for create, avoid sending to frontend

    // ✅ Old constructor (without serviceType) – keep if used anywhere:
    public ServiceProviderDTO(
            Long id,
            String name,
            String email,
            String phone,
            String city,
            int experience,
            boolean available,
            double basePrice,
            Long categoryId,
            String categoryTitle
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.city = city;
        this.experience = experience;
        this.available = available;
        this.basePrice = basePrice;
        this.categoryId = categoryId;
        this.categoryTitle = categoryTitle;
    }

    // ✅ NEW constructor that matches your current usage:
    public ServiceProviderDTO(
            Long id,
            String name,
            String email,
            String phone,
            String city,
            int experience,
            boolean available,
            double basePrice,
            String serviceType,
            Long categoryId,
            String categoryTitle
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.city = city;
        this.experience = experience;
        this.available = available;
        this.basePrice = basePrice;
        this.serviceType = serviceType;
        this.categoryId = categoryId;
        this.categoryTitle = categoryTitle;
    }
}
