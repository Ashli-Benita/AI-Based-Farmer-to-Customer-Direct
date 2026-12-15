package com.farmlink.backend.repository;

import com.farmlink.backend.entity.PriceObservation;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PriceObservationRepository extends JpaRepository<PriceObservation, Long> {

    @Query("""
            SELECT po FROM PriceObservation po
            LEFT JOIN FETCH po.product p
            WHERE (:commodity IS NULL OR LOWER(po.commodityEn) LIKE LOWER(CONCAT('%', :commodity, '%')))
              AND (:district IS NULL OR LOWER(po.district) LIKE LOWER(CONCAT('%', :district, '%')))
            ORDER BY po.observationDate DESC, po.id DESC
            """)
    List<PriceObservation> searchObservations(
            @Param("commodity") String commodity,
            @Param("district") String district);
}
