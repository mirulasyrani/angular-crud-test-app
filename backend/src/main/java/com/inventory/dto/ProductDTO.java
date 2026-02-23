package com.inventory.dto;

import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductDTO {
    private Long id;

    @NotBlank @Size(min = 2, max = 150)
    private String name;

    @NotBlank @Pattern(regexp = "^[A-Z]{2,5}-\\d{3,6}$")
    private String sku;

    @NotBlank
    private String description;

    @NotNull
    private Long categoryId;

    private String categoryName;

    @NotNull @DecimalMin("0.01")
    private BigDecimal price;

    @Min(0)
    private int quantity;

    private String imageUrl;
}
