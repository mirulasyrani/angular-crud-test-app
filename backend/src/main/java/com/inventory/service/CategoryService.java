package com.inventory.service;

import com.inventory.dto.CategoryDTO;
import com.inventory.entity.Category;
import com.inventory.repository.CategoryRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {

    private final CategoryRepository categoryRepo;

    @Transactional(readOnly = true)
    public List<CategoryDTO> getAll() {
        return categoryRepo.findAllWithProducts()
                .stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public CategoryDTO getById(Long id) {
        return toDTO(findOrThrow(id));
    }

    public CategoryDTO create(CategoryDTO dto) {
        Category category = Category.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .build();
        return toDTO(categoryRepo.save(category));
    }

    public CategoryDTO update(Long id, CategoryDTO dto) {
        Category category = findOrThrow(id);
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        return toDTO(categoryRepo.save(category));
    }

    public void delete(Long id) {
        categoryRepo.delete(findOrThrow(id));
    }

    /* ── helpers ── */

    private Category findOrThrow(Long id) {
        return categoryRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category not found: " + id));
    }

    private CategoryDTO toDTO(Category c) {
        return CategoryDTO.builder()
                .id(c.getId())
                .name(c.getName())
                .description(c.getDescription())
                .productCount(c.getProductCount())
                .build();
    }
}
