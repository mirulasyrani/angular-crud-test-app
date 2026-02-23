package com.inventory.service;

import com.inventory.dto.ProductDTO;
import com.inventory.entity.Category;
import com.inventory.entity.Product;
import com.inventory.repository.CategoryRepository;
import com.inventory.repository.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepo;
    private final CategoryRepository categoryRepo;

    @Transactional(readOnly = true)
    public List<ProductDTO> getAll(String search, Long categoryId) {
        return productRepo.search(search, categoryId)
                .stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public ProductDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    public ProductDTO create(ProductDTO dto) {
        Category category = categoryRepo.findById(dto.getCategoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category not found: " + dto.getCategoryId()));

        Product product = Product.builder()
                .name(dto.getName())
                .sku(dto.getSku())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .quantity(dto.getQuantity())
                .imageUrl(dto.getImageUrl())
                .category(category)
                .build();

        return toDTO(productRepo.save(product));
    }

    public ProductDTO update(Long id, ProductDTO dto) {
        Product product = findOrThrow(id);
        Category category = categoryRepo.findById(dto.getCategoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category not found: " + dto.getCategoryId()));

        product.setName(dto.getName());
        product.setSku(dto.getSku());
        product.setDescription(dto.getDescription());
        product.setPrice(dto.getPrice());
        product.setQuantity(dto.getQuantity());
        product.setImageUrl(dto.getImageUrl());
        product.setCategory(category);

        return toDTO(productRepo.save(product));
    }

    public void delete(Long id) {
        productRepo.delete(findOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<ProductDTO> getLowStock(int threshold) {
        return productRepo.findByQuantityLessThanEqual(threshold)
                .stream().map(this::toDTO).toList();
    }

    /* ── helpers ── */

    private Product findOrThrow(Long id) {
        return productRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found: " + id));
    }

    private ProductDTO toDTO(Product p) {
        return ProductDTO.builder()
                .id(p.getId())
                .name(p.getName())
                .sku(p.getSku())
                .description(p.getDescription())
                .categoryId(p.getCategoryId())
                .categoryName(p.getCategoryName())
                .price(p.getPrice())
                .quantity(p.getQuantity())
                .imageUrl(p.getImageUrl())
                .build();
    }
}
