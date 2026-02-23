package com.inventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(min = 2, max = 150)
    @Column(nullable = false)
    private String name;

    @NotBlank
    @Pattern(regexp = "^[A-Z]{2,5}-\\d{3,6}$", message = "SKU must match pattern XX-000")
    @Column(nullable = false, unique = true)
    private String sku;

    @NotBlank
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @NotNull
    @DecimalMin(value = "0.01")
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Min(0)
    @Column(nullable = false)
    private int quantity;

    @Column(name = "image_url")
    private String imageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    /** Helper to expose category name in DTO mapping. */
    @Transient
    public String getCategoryName() {
        return category == null ? null : category.getName();
    }

    @Transient
    public Long getCategoryId() {
        return category == null ? null : category.getId();
    }
}
