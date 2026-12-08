package com.farmlink.backend.repository;

import com.farmlink.backend.entity.FarmerProfile;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface FarmerProfileRepository extends JpaRepository<FarmerProfile, Long> {

    Optional<FarmerProfile> findByUserId(Long userId);

    @Query("""
            SELECT fp FROM FarmerProfile fp
            JOIN FETCH fp.user u
            LEFT JOIN FETCH fp.registeredByAssistant ra
            LEFT JOIN FETCH ra.user rau
            WHERE fp.id = :id
            """)
    Optional<FarmerProfile> findDetailedById(@Param("id") Long id);

    @Query("""
            SELECT fp FROM FarmerProfile fp
            JOIN FETCH fp.user u
            LEFT JOIN FETCH fp.registeredByAssistant ra
            LEFT JOIN FETCH ra.user rau
            WHERE (:district IS NULL OR LOWER(fp.district) LIKE LOWER(CONCAT('%', :district, '%')))
              AND (:search IS NULL
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(u.phone) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(fp.village) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY fp.createdAt DESC
            """)
    List<FarmerProfile> searchDetailed(
            @Param("district") String district,
            @Param("search") String search);

    long countByRegisteredByAssistantId(Long assistantId);
}
