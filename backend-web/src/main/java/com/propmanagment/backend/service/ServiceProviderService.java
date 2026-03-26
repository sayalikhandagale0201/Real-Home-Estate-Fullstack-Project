package com.propmanagment.backend.service;

import com.propmanagment.backend.dto.ProviderSignupRequest;
import com.propmanagment.backend.dto.ServiceProviderDTO;
import com.propmanagment.backend.model.ServiceCategory;
import com.propmanagment.backend.model.ServiceProvider;
import com.propmanagment.backend.model.ServiceType;
import com.propmanagment.backend.repository.ServiceCategoryRepository;
import com.propmanagment.backend.repository.ServiceProviderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ServiceProviderService {

    @Autowired
    private ServiceProviderRepository providerRepo;

    @Autowired
    private ServiceCategoryRepository categoryRepo;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    // ========= REGISTER PROVIDER =========
    public ServiceProvider register(ProviderSignupRequest req) {

        if (providerRepo.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        ServiceProvider provider = new ServiceProvider();
        provider.setName(req.getName());
        provider.setEmail(req.getEmail());
        provider.setPhone(req.getPhone());
        provider.setCity(req.getCity());
        provider.setExperience(req.getExperience());
        provider.setBasePrice(req.getBasePrice());
        provider.setAvailable(true);

        // 1) Map String -> enum (ServiceType)
        ServiceType type;
        try {
            type = ServiceType.valueOf(req.getServiceType());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid service type: " + req.getServiceType());
        }
        provider.setServiceType(type);

        // 2) Link provider to ServiceCategory by title ("Plumber", "Electrician", etc.)
        ServiceCategory category = categoryRepo.findByTitleIgnoreCase(req.getServiceType())
                .orElseThrow(() ->
                        new IllegalArgumentException("No category found for service type: " + req.getServiceType())
                );
        provider.setCategory(category);

        // 3) Hash password
        provider.setPassword(passwordEncoder.encode(req.getPassword()));

        try {
            return providerRepo.save(provider);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalArgumentException("Invalid data. Please check fields.");
        }
    }

    // ========= LOGIN =========
    public ServiceProvider login(String email, String password) {
        ServiceProvider provider = providerRepo.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Email not found"));

        if (!passwordEncoder.matches(password, provider.getPassword())) {
            throw new IllegalArgumentException("Incorrect password");
        }

        return provider;
    }

    // ========= GET PROVIDERS BY CATEGORY =========
    public List<ServiceProviderDTO> getProvidersByCategory(Long categoryId, String city) {

        List<ServiceProvider> providers;

        if (city != null && !city.isBlank()) {
            providers = providerRepo.findByCategoryIdAndCityIgnoreCase(categoryId, city);
        } else {
            providers = providerRepo.findByCategoryId(categoryId);
        }

        return providers.stream()
                .map(sp -> new ServiceProviderDTO(
                        sp.getId(),
                        sp.getName(),
                        sp.getEmail(),
                        sp.getPhone(),
                        sp.getCity(),
                        sp.getExperience(),
                        sp.isAvailable(),
                        sp.getBasePrice(),
                        sp.getServiceType() != null ? sp.getServiceType().name() : null,
                        sp.getCategory() != null ? sp.getCategory().getId() : null,
                        sp.getCategory() != null ? sp.getCategory().getTitle() : null
                ))
                .collect(Collectors.toList());
    }

    public void deleteProvider(Long id) {
        providerRepo.deleteById(id);
    }
}
