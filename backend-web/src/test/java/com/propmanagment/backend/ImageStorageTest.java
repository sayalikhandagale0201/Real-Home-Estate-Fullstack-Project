package com.propmanagment.backend;

import com.propmanagment.backend.model.Property;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.PropertyType;
import com.propmanagment.backend.model.FurnishingType;
import com.propmanagment.backend.repository.PropertyRepository;
import com.propmanagment.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
public class ImageStorageTest {

    @Autowired
    private PropertyRepository propertyRepository;
    
    @Autowired
    private UserRepository userRepository;

    @Test
    @Transactional
    public void testBase64ImageStorage() {
        // Create a test user
        User user = new User();
        user.setName("Test User");
        user.setEmail("test@example.com");
        user.setPassword("password");
        user.setRole(com.propmanagment.backend.model.Role.OWNER);
        User savedUser = userRepository.save(user);
        
        // Create a property with base64 image data
        Property property = new Property();
        property.setTitle("Test Property");
        property.setDescription("Test property with base64 image");
        property.setLocation("Test Location");
        property.setRent(1000.0);
        property.setBhk(2);
        property.setBath(2);
        property.setSize(1000.0);
        property.setPropertyType(PropertyType.APARTMENT);
        property.setFurnishing(FurnishingType.FURNISHED);
        
        // Add base64 image data
        List<String> imageUrls = Arrays.asList(
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        );
        property.setImageUrls(imageUrls);
        property.setOwner(savedUser);
        
        // Save the property
        Property savedProperty = propertyRepository.save(property);
        
        // Retrieve the property
        Optional<Property> retrievedProperty = propertyRepository.findById(savedProperty.getId());
        
        // Verify that the property was saved and retrieved correctly
        assertThat(retrievedProperty).isPresent();
        assertThat(retrievedProperty.get().getImageUrls()).isNotNull();
        assertThat(retrievedProperty.get().getImageUrls()).hasSize(1);
        assertThat(retrievedProperty.get().getImageUrls().get(0)).isEqualTo(
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
        );
        
        // Clean up
        propertyRepository.delete(savedProperty);
        userRepository.delete(savedUser);
    }
}