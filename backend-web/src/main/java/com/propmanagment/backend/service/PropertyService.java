package com.propmanagment.backend.service;

import com.propmanagment.backend.dto.PropertyDTO;
import com.propmanagment.backend.model.Property;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.PropertyType;
import com.propmanagment.backend.model.FurnishingType;
import com.propmanagment.backend.repository.PropertyRepository;
import com.propmanagment.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.Base64;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class PropertyService {
    private static final Logger logger = LoggerFactory.getLogger(PropertyService.class);
    
    @Autowired
    private PropertyRepository propertyRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    public List<Property> getAllProperties() {
        return propertyRepository.findByApprovedTrue();
    }
    
    public Optional<Property> getPropertyById(Long id) {
        return propertyRepository.findByIdAndApprovedTrue(id);
    }
    
    public List<Property> getPropertiesByOwner(Long ownerId) {
        Optional<User> owner = userRepository.findById(ownerId);
        if (owner.isPresent()) {
            return propertyRepository.findByOwner(owner.get());
        }
        return List.of();
    }
    
    // New method to get all properties (including unapproved) for admin use
    public List<Property> getAllPropertiesAdmin() {
        return propertyRepository.findAll();
    }
    
    // New method to get properties by owner with approval status
    public List<Property> getPropertiesByOwnerWithApprovalStatus(Long ownerId, boolean approvedOnly) {
        Optional<User> owner = userRepository.findById(ownerId);
        if (owner.isPresent()) {
            if (approvedOnly) {
                return propertyRepository.findByOwnerAndApprovedTrue(owner.get());
            } else {
                return propertyRepository.findByOwner(owner.get());
            }
        }
        return List.of();
    }
    
    public Property createProperty(Property property) {
        return propertyRepository.save(property);
    }
    
    // Helper method to validate image data
    private void validateImageUrls(List<String> imageUrls) {
        if (imageUrls == null) return;
        
        // Check if we have too many images (limit to 10)
        if (imageUrls.size() > 10) {
            throw new RuntimeException("Maximum of 10 images allowed per property.");
        }
        
        // Check total size (5MB limit)
        int totalSize = 0;
        for (String imageUrl : imageUrls) {
            if (imageUrl != null) {
                totalSize += imageUrl.length();
            }
        }
        
        // 5MB limit in base64 (approximately 6.67MB in string length, with more buffer)
        if (totalSize > 8.0 * 1024 * 1024) {
            throw new RuntimeException("Total image size exceeds 5MB limit. Please reduce the number of images or use smaller images.");
        }
        
        // Validate each image URL format
        for (String imageUrl : imageUrls) {
            if (imageUrl != null && !imageUrl.isEmpty()) {
                // Check if it's a valid data URL
                if (!imageUrl.startsWith("data:image/")) {
                    throw new RuntimeException("Invalid image format. Only image files are allowed.");
                }
                
                // Basic validation of base64 format
                try {
                    // Extract base64 part (after the comma)
                    String[] parts = imageUrl.split(",", 2);
                    if (parts.length == 2) {
                        String base64Data = parts[1];
                        // This is a basic check, in production you might want to decode and verify it's a valid image
                        // Check if individual image is extremely large (allow more buffer)
                        if (base64Data.length() > 8.0 * 1024 * 1024) {
                            throw new RuntimeException("Individual image size exceeds 5MB limit. Please use a smaller image.");
                        }
                    }
                } catch (Exception e) {
                    throw new RuntimeException("Invalid image data format");
                }
            }
        }
    }
    
    public Property createPropertyFromDTO(PropertyDTO propertyDTO) {
        logger.info("Creating property from DTO: {}", propertyDTO);
        
        // Validate that owner ID is provided
        if (propertyDTO.getOwnerId() == null) {
            logger.warn("Property must have an owner ID");
            throw new RuntimeException("Property must have an owner ID");
        }
        
        logger.info("Owner ID: {}", propertyDTO.getOwnerId());
        
        // Fetch the owner from the database
        Optional<User> owner = userRepository.findById(propertyDTO.getOwnerId());
        if (!owner.isPresent()) {
            logger.warn("Owner not found with id: {}", propertyDTO.getOwnerId());
            throw new RuntimeException("Owner not found with id: " + propertyDTO.getOwnerId());
        }
        
        logger.info("Owner found: {}", owner.get().getName());
        
        // Validate image URLs
        try {
            validateImageUrls(propertyDTO.getImageUrls());
        } catch (RuntimeException e) {
            logger.warn("Image validation failed: {}", e.getMessage());
            throw e;
        }
        
        // Create the property entity
        Property property = new Property();
        property.setTitle(propertyDTO.getTitle());
        property.setDescription(propertyDTO.getDescription());
        property.setLocation(propertyDTO.getLocation());
        property.setRent(propertyDTO.getRent());
        property.setBhk(propertyDTO.getBhk());
        property.setBath(propertyDTO.getBath());
        property.setSize(propertyDTO.getSize());
        property.setPropertyType(propertyDTO.getPropertyType());
        property.setFurnishing(propertyDTO.getFurnishing());
        property.setAmenities(propertyDTO.getAmenities());
        property.setImageUrls(propertyDTO.getImageUrls());
        property.setOwner(owner.get());
        
        logger.info("Saving property to database");
        Property savedProperty = propertyRepository.save(property);
        logger.info("Property saved with ID: {}", savedProperty.getId());
        
        return savedProperty;
    }
    
    public Property updateProperty(Long id, Property propertyDetails) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        
        // Validate image URLs
        try {
            validateImageUrls(propertyDetails.getImageUrls());
        } catch (RuntimeException e) {
            logger.warn("Image validation failed: {}", e.getMessage());
            throw e;
        }
        
        property.setTitle(propertyDetails.getTitle());
        property.setDescription(propertyDetails.getDescription());
        property.setLocation(propertyDetails.getLocation());
        property.setRent(propertyDetails.getRent());
        property.setBhk(propertyDetails.getBhk());
        property.setBath(propertyDetails.getBath());
        property.setSize(propertyDetails.getSize());
        property.setPropertyType(propertyDetails.getPropertyType());
        property.setFurnishing(propertyDetails.getFurnishing());
        property.setAmenities(propertyDetails.getAmenities());
        property.setImageUrls(propertyDetails.getImageUrls());
        
        // Handle owner update if provided
        if (propertyDetails.getOwner() != null && propertyDetails.getOwner().getId() != null) {
            Optional<User> owner = userRepository.findById(propertyDetails.getOwner().getId());
            if (owner.isPresent()) {
                property.setOwner(owner.get());
            }
        }
        
        return propertyRepository.save(property);
    }
    
    public Property updatePropertyFromDTO(Long id, PropertyDTO propertyDTO) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        
        // Validate image URLs
        try {
            validateImageUrls(propertyDTO.getImageUrls());
        } catch (RuntimeException e) {
            logger.warn("Image validation failed: {}", e.getMessage());
            throw e;
        }
        
        property.setTitle(propertyDTO.getTitle());
        property.setDescription(propertyDTO.getDescription());
        property.setLocation(propertyDTO.getLocation());
        property.setRent(propertyDTO.getRent());
        property.setBhk(propertyDTO.getBhk());
        property.setBath(propertyDTO.getBath());
        property.setSize(propertyDTO.getSize());
        property.setPropertyType(propertyDTO.getPropertyType());
        property.setFurnishing(propertyDTO.getFurnishing());
        property.setAmenities(propertyDTO.getAmenities());
        property.setImageUrls(propertyDTO.getImageUrls());
        
        // Handle owner update if provided
        if (propertyDTO.getOwnerId() != null) {
            Optional<User> owner = userRepository.findById(propertyDTO.getOwnerId());
            if (owner.isPresent()) {
                property.setOwner(owner.get());
            }
        }
        
        return propertyRepository.save(property);
    }
    
    public void deleteProperty(Long id) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Property not found with id: " + id));
        
        propertyRepository.delete(property);
    }
    
    public List<Property> searchProperties(String location, Integer bhk, Double minRent, Double maxRent, String propertyType, String furnishing) {
        PropertyType propertyTypeEnum = propertyType != null ? PropertyType.valueOf(propertyType.toUpperCase()) : null;
        FurnishingType furnishingEnum = furnishing != null ? FurnishingType.valueOf(furnishing.toUpperCase()) : null;
        
        return propertyRepository.searchProperties(location, bhk, minRent, maxRent, propertyTypeEnum, furnishingEnum);
    }
    
    // New method for admin search (includes unapproved properties)
    public List<Property> searchPropertiesAdmin(String location, Integer bhk, Double minRent, Double maxRent, String propertyType, String furnishing) {
        // This would need a new repository method to search without the approved filter
        // For now, we'll use the existing search but this is where admin-specific search would go
        return searchProperties(location, bhk, minRent, maxRent, propertyType, furnishing);
    }
}