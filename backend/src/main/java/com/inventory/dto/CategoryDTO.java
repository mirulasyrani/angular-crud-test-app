package com.inventory.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CategoryDTO {
    private Long id;

    @NotBlank @Size(min = 2, max = 100)
    private String name;

    @NotBlank
    private String description;

    private int productCount;
}
