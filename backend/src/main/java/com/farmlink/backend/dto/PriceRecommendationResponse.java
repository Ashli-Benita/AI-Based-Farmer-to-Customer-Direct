package com.farmlink.backend.dto;

import com.farmlink.backend.entity.VerificationStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record PriceRecommendationResponse(
        String commodityEn,
        String variety,
        String district,
        String unit,
        BigDecimal recommendedMin,
        BigDecimal recommendedModal,
        BigDecimal recommendedMax,
        String methodUsed,
        String modelDetails,
        int historicalSampleCount,
        String sourceName,
        LocalDate latestObservationDate,
        VerificationStatus verificationStatus,
        String disclaimer,
        List<MarketPriceResponse> recentRecords
) {
}
