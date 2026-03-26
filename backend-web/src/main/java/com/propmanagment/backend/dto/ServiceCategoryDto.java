package com.propmanagment.backend.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ServiceCategoryDto {
    private Long id;
    private String title;
    private String description;
    private String icon;
    private boolean available;
    private double price;
}
