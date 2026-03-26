package com.propmanagment.backend;

import com.propmanagment.backend.util.DatabaseTestUtil;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Lazy;

@SpringBootApplication
public class BackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    @Bean
    public CommandLineRunner testData(ApplicationContext context) {
        return args -> {
            // Test database connection on startup
            DatabaseTestUtil databaseTestUtil = context.getBean(DatabaseTestUtil.class);
            databaseTestUtil.testDatabaseConnection();
        };
    }
}