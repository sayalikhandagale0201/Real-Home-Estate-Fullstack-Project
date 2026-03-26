package com.propmanagment.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

	@Test
	void testFurnishingTypeEnum() {
		// Test that all furnishing types exist
		assertNotNull(com.propmanagment.backend.model.FurnishingType.UNFURNISHED);
		assertNotNull(com.propmanagment.backend.model.FurnishingType.SEMI_FURNISHED);
		assertNotNull(com.propmanagment.backend.model.FurnishingType.FURNISHED);
	}
}