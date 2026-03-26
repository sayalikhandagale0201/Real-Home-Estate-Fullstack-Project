package com.propmanagment.backend;

import com.propmanagment.backend.service.AdminStatisticsService;
import com.propmanagment.backend.repository.UserRepository;
import com.propmanagment.backend.repository.PropertyRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
public class AdminStatisticsServiceTest {

    @Autowired
    private AdminStatisticsService adminStatisticsService;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PropertyRepository propertyRepository;

    @Test
    public void testGetDashboardStatistics() {
        // Test that the service method works without throwing exceptions
        Map<String, Object> statistics = adminStatisticsService.getDashboardStatistics();
        
        // Verify that the statistics map is not null
        assertNotNull(statistics);
        
        // Verify that all expected keys are present
        assertTrue(statistics.containsKey("totalUsers"));
        assertTrue(statistics.containsKey("totalProperties"));
        assertTrue(statistics.containsKey("approvedProperties"));
        assertTrue(statistics.containsKey("pendingProperties"));
        assertTrue(statistics.containsKey("userRoleDistribution"));
        assertTrue(statistics.containsKey("recentUsersCount"));
        assertTrue(statistics.containsKey("recentPropertiesCount"));
        
        // Verify that the counts are non-negative
        assertTrue((Long) statistics.get("totalUsers") >= 0);
        assertTrue((Long) statistics.get("totalProperties") >= 0);
        assertTrue((Long) statistics.get("approvedProperties") >= 0);
        assertTrue((Long) statistics.get("pendingProperties") >= 0);
        assertTrue((Integer) statistics.get("recentUsersCount") >= 0);
        assertTrue((Integer) statistics.get("recentPropertiesCount") >= 0);
    }
}