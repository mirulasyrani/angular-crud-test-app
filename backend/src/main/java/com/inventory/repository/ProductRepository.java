package com.inventory.repository;

import com.inventory.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySku(String sku);

    @Query("SELECT p FROM Product p JOIN FETCH p.category")
    List<Product> findAllWithCategory();

    @Query("""
        SELECT p FROM Product p JOIN FETCH p.category c
        WHERE (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:categoryId IS NULL OR c.id = :categoryId)
    """)
    List<Product> search(@Param("search") String search,
                         @Param("categoryId") Long categoryId);

    List<Product> findByQuantityLessThanEqual(int threshold);
}
