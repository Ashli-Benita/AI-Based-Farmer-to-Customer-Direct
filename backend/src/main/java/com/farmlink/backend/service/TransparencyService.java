package com.farmlink.backend.service;

import com.farmlink.backend.dto.PriceObservationRequest;
import com.farmlink.backend.dto.PriceObservationResponse;
import com.farmlink.backend.entity.AvailabilityStatus;
import com.farmlink.backend.entity.PriceObservation;
import com.farmlink.backend.entity.VerificationStatus;
import com.farmlink.backend.repository.PriceObservationRepository;
import com.farmlink.backend.repository.ProductRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransparencyService {

    private static final List<AvailabilityStatus> ACTIVE_STATUSES =
            List.of(AvailabilityStatus.AVAILABLE, AvailabilityStatus.LOW_STOCK);

    private final PriceObservationRepository observationRepository;
    private final ProductRepository productRepository;

    public TransparencyService(
            PriceObservationRepository observationRepository,
            ProductRepository productRepository) {
        this.observationRepository = observationRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<PriceObservationResponse> listObservations(String commodity, String district) {
        return observationRepository
                .searchObservations(normalizeBlank(commodity), normalizeBlank(district))
                .stream()
                .map(po -> {
                    BigDecimal liveAvg = productRepository.findAveragePriceByCommodity(
                            ACTIVE_STATUSES, po.getCommodityEn());
                    BigDecimal roundedAvg = liveAvg != null
                            ? liveAvg.setScale(2, RoundingMode.HALF_UP)
                            : null;
                    return PriceObservationResponse.fromEntity(po, roundedAvg);
                })
                .toList();
    }

    @Transactional
    public PriceObservationResponse addObservation(PriceObservationRequest request) {
        PriceObservation po = new PriceObservation();
        po.setCommodityEn(request.commodityEn().trim());
        po.setVariety(normalizeBlank(request.variety()));
        po.setDistrict(request.district().trim());
        po.setObservationDate(request.observationDate());
        po.setFarmerSellingPrice(request.farmerSellingPrice());
        po.setWholesalePrice(request.wholesalePrice());
        po.setRetailPrice(request.retailPrice());
        po.setUnit(normalizeBlank(request.unit()) != null ? request.unit().trim() : "kg");
        po.setFarmerPriceStatus(resolveStatus(request.farmerSellingPrice(), request.farmerPriceStatus()));
        po.setWholesalePriceStatus(resolveStatus(request.wholesalePrice(), request.wholesalePriceStatus()));
        po.setRetailPriceStatus(resolveStatus(request.retailPrice(), request.retailPriceStatus()));
        po.setSourceName(request.sourceName().trim());
        po.setNotes(normalizeBlank(request.notes()));

        PriceObservation saved = observationRepository.save(po);
        return PriceObservationResponse.fromEntity(saved, null);
    }

    private VerificationStatus resolveStatus(BigDecimal price, VerificationStatus provided) {
        if (price == null) {
            return VerificationStatus.UNAVAILABLE;
        }
        return provided != null ? provided : VerificationStatus.VERIFIED;
    }

    private String normalizeBlank(String value) {
        return (value == null || value.trim().isEmpty()) ? null : value.trim();
    }
}
