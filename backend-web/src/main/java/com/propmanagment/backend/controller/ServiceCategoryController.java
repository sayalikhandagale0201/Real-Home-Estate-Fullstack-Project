package com.propmanagment.backend.controller;

import com.propmanagment.backend.dto.ServiceCategoryDto;
import com.propmanagment.backend.model.ServiceCategory;
import com.propmanagment.backend.service.ServiceCategoryService;
import org.springframework.beans.BeanUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin("*")
public class ServiceCategoryController {

    private final ServiceCategoryService service;

    public ServiceCategoryController(ServiceCategoryService service) {
        this.service = service;
    }

    // Convert Entity → DTO
    private ServiceCategoryDto convertToDto(ServiceCategory category) {
        ServiceCategoryDto dto = new ServiceCategoryDto();
        BeanUtils.copyProperties(category, dto);
        return dto;
    }

    // Convert DTO → Entity
    private ServiceCategory convertToEntity(ServiceCategoryDto dto) {
        ServiceCategory category = new ServiceCategory();
        BeanUtils.copyProperties(dto, category);
        return category;
    }

    // Create Category
    @PostMapping
    public ResponseEntity<ServiceCategoryDto> create(@RequestBody ServiceCategoryDto dto) {
        ServiceCategory saved = service.createCategory(convertToEntity(dto));
        return ResponseEntity.ok(convertToDto(saved));
    }

    // Get All
    @GetMapping
    public ResponseEntity<List<ServiceCategoryDto>> getAll() {
        List<ServiceCategoryDto> list = service.getAllCategories()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    // Update
    @PutMapping("/{id}")
    public ResponseEntity<ServiceCategoryDto> update(
            @PathVariable Long id,
            @RequestBody ServiceCategoryDto dto) {
        ServiceCategory updated = service.updateCategory(id, convertToEntity(dto));
        return ResponseEntity.ok(convertToDto(updated));
    }

    // Delete
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
