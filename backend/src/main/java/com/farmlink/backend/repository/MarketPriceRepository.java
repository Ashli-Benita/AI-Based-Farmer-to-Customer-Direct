package com.farmlink.backend.repository;

import com.farmlink.backend.entity.MarketPrice;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MarketPriceRepository extends JpaRepository<MarketPrice, Long> {

    @Query("""
            SELECT mp FROM MarketPrice mp
            WHERE (:commodity IS NULL
                   OR LOWER(mp.commodityEn) LIKE LOWER(CONCAT('%', :commodity, '%'))
                   OR LOWER(COALESCE(mp.commodityTa, '')) LIKE LOWER(CONCAT('%', :commodity, '%')))
              AND (:district IS NULL
                   OR LOWER(mp.district) LIKE LOWER(CONCAT('%', :district, '%')))
            ORDER BY mp.priceDate DESC, mp.id DESC
            """)
    List<MarketPrice> searchMarketPrices(
            @Param("commodity") String commodity,
            @Param("district") String district);

    @Query("SELECT DISTINCT mp.commodityEn FROM MarketPrice mp ORDER BY mp.commodityEn ASC")
    List<String> findDistinctCommodities();

    @Query("SELECT DISTINCT mp.district FROM MarketPrice mp ORDER BY mp.district ASC")
    List<String> findDistinctDistricts();
}
