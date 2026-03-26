package com.propmanagment.backend;

import com.propmanagment.backend.model.Property;
import com.propmanagment.backend.model.User;
import com.propmanagment.backend.model.Role;
import com.propmanagment.backend.model.PropertyType;
import com.propmanagment.backend.model.FurnishingType;
import com.propmanagment.backend.repository.PropertyRepository;
import com.propmanagment.backend.repository.UserRepository;
import com.propmanagment.backend.service.PropertyService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class PropertyModuleTest {

    @Autowired
    private PropertyRepository propertyRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PropertyService propertyService;
    
    @Test
    public void testCreateProperty() {
        // Create a user (owner)
        User owner = new User();
        owner.setName("Test Owner");
        owner.setEmail("owner@test.com");
        owner.setPhone("1234567890");
        owner.setPassword("password");
        owner.setRole(Role.OWNER);
        User savedOwner = userRepository.save(owner);
        
        // Create a property
        Property property = new Property();
        property.setTitle("Test Property");
        property.setDescription("A beautiful test property");
        property.setLocation("Test City");
        property.setRent(50000.0);
        property.setBhk(3);
        property.setBath(2);
        property.setSize(1500.0);
        property.setPropertyType(PropertyType.APARTMENT);
        property.setFurnishing(FurnishingType.FURNISHED);
        property.setOwner(savedOwner);
        
        // Save the property
        Property savedProperty = propertyRepository.save(property);
        
        // Verify the property was saved
        assertNotNull(savedProperty.getId());
        assertEquals("Test Property", savedProperty.getTitle());
        assertEquals(savedOwner.getId(), savedProperty.getOwner().getId());
    }
    
    @Test
    public void testSearchProperties() {
        // Create a user (owner)
        User owner = new User();
        owner.setName("Test Owner");
        owner.setEmail("owner2@test.com");
        owner.setPhone("1234567891");
        owner.setPassword("password");
        owner.setRole(Role.OWNER);
        User savedOwner = userRepository.save(owner);
        
        // Create properties
        Property property1 = new Property();
        property1.setTitle("Luxury Apartment");
        property1.setDescription("A luxurious apartment");
        property1.setLocation("Mumbai");
        property1.setRent(75000.0);
        property1.setBhk(3);
        property1.setBath(3);
        property1.setSize(1800.0);
        property1.setPropertyType(PropertyType.APARTMENT);
        property1.setFurnishing(FurnishingType.FURNISHED);
        property1.setOwner(savedOwner);
        propertyRepository.save(property1);
        
        Property property2 = new Property();
        property2.setTitle("Cozy Villa");
        property2.setDescription("A cozy villa");
        property2.setLocation("Bangalore");
        property2.setRent(45000.0);
        property2.setBhk(2);
        property2.setBath(2);
        property2.setSize(1200.0);
        property2.setPropertyType(PropertyType.VILLA);
        property2.setFurnishing(FurnishingType.SEMI_FURNISHED);
        property2.setOwner(savedOwner);
        propertyRepository.save(property2);
        
        // Test search by location
        List<Property> mumbaiProperties = propertyRepository.findByLocationContainingIgnoreCase("Mumbai");
        assertEquals(1, mumbaiProperties.size());
        assertEquals("Luxury Apartment", mumbaiProperties.get(0).getTitle());
        
        // Test search by BHK
        List<Property> threeBhkProperties = propertyRepository.findByBhk(3);
        assertEquals(1, threeBhkProperties.size());
        assertEquals("Luxury Apartment", threeBhkProperties.get(0).getTitle());
        
        // Test search by rent range
        List<Property> affordableProperties = propertyRepository.findByRentBetween(40000.0, 50000.0);
        assertEquals(1, affordableProperties.size());
        assertEquals("Cozy Villa", affordableProperties.get(0).getTitle());
    }
    
    @Test
    public void testPropertyService() {
        // Create a user (owner)
        User owner = new User();
        owner.setName("Test Owner");
        owner.setEmail("owner3@test.com");
        owner.setPhone("1234567892");
        owner.setPassword("password");
        owner.setRole(Role.OWNER);
        User savedOwner = userRepository.save(owner);
        
        // Test get all properties
        List<Property> allProperties = propertyService.getAllProperties();
        assertNotNull(allProperties);
        
        // Test get properties by owner
        List<Property> ownerProperties = propertyService.getPropertiesByOwner(savedOwner.getId());
        assertNotNull(ownerProperties);
    }
}