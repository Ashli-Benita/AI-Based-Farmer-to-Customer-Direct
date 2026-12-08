package com.farmlink.backend.service;

import com.farmlink.backend.dto.HealthStatusResponse;
import com.farmlink.backend.repository.CategoryRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HealthService {

    private final CategoryRepository categoryRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public HealthService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    /**
     * Executes a lightweight SQL check (`SELECT 1`) and reads the `categories` count
     * to verify live MySQL connectivity through Spring Data JPA.
     */
    @Transactional(readOnly = true)
    public HealthStatusResponse checkHealth() {
        entityManager.createNativeQuery("SELECT 1").getSingleResult();
        long categoryCount = categoryRepository.count();
        return new HealthStatusResponse("FarmLink Backend", "UP", "CONNECTED", categoryCount);
    }
}
