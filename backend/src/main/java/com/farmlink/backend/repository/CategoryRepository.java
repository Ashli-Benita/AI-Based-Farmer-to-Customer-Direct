package com.farmlink.backend.repository;

import com.farmlink.backend.entity.Category;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Spring Data JPA repository providing CRUD and query methods for `categories`.
 */
public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findAllByOrderByIdAsc();

    Optional<Category> findByNameEnIgnoreCase(String nameEn);
}
