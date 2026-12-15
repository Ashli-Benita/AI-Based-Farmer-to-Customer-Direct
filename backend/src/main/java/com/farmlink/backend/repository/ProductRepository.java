package com.farmlink.backend.repository;

import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.Product;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
            SELECT p FROM Product p
            JOIN FETCH p.category c
            JOIN FETCH p.farmer f
            JOIN FETCH f.user u
            LEFT JOIN FETCH p.createdByAssistant ca
            LEFT JOIN FETCH ca.user cau
            WHERE f.id = :farmerId
            ORDER BY p.createdAt DESC
            """)
    List<Product> findDetailedByFarmerId(@Param("farmerId") Long farmerId);

    @Query("""
            SELECT p FROM Product p
            JOIN FETCH p.category c
            JOIN FETCH p.farmer f
            JOIN FETCH f.user u
            LEFT JOIN FETCH p.createdByAssistant ca
            LEFT JOIN FETCH ca.user cau
            WHERE p.id = :id
            """)
    Optional<Product> findDetailedById(@Param("id") Long id);

    long countByFarmerId(Long farmerId);

    long countByFarmerIdAndAvailabilityStatusIn(
            Long farmerId, Collection<AvailabilityStatus> statuses);

    long countByAvailabilityStatusIn(Collection<AvailabilityStatus> statuses);

    @Query("""
            SELECT AVG(p.expectedPricePerUnit) FROM Product p
            WHERE p.availabilityStatus IN :statuses
              AND LOWER(p.nameEn) LIKE LOWER(CONCAT('%', :commodity, '%'))
            """)
    java.math.BigDecimal findAveragePriceByCommodity(
            @Param("statuses") Collection<AvailabilityStatus> statuses,
            @Param("commodity") String commodity);

    @Query("""
            SELECT p FROM Product p
            JOIN FETCH p.category c
            JOIN FETCH p.farmer f
            JOIN FETCH f.user u
            LEFT JOIN FETCH p.createdByAssistant ca
            LEFT JOIN FETCH ca.user cau
            WHERE p.availabilityStatus IN :statuses
              AND (:categoryId IS NULL OR c.id = :categoryId)
              AND (:district IS NULL OR LOWER(p.locationDistrict) LIKE LOWER(CONCAT('%', :district, '%')))
              AND (:search IS NULL
                   OR LOWER(p.nameEn) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(p.nameTa, '')) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(COALESCE(p.variety, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY p.createdAt DESC
            """)
    List<Product> searchMarketplace(
            @Param("statuses") Collection<AvailabilityStatus> statuses,
            @Param("categoryId") Long categoryId,
            @Param("district") String district,
            @Param("search") String search);
}
