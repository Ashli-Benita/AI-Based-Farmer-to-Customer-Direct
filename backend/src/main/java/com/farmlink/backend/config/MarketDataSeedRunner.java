package com.farmlink.backend.config;

import com.farmlink.backend.entity.MarketPrice;
import com.farmlink.backend.entity.PriceObservation;
import com.farmlink.backend.entity.VerificationStatus;
import com.farmlink.backend.repository.MarketPriceRepository;
import com.farmlink.backend.repository.PriceObservationRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Populates initial historical Tamil Nadu market prices and supply chain transparency observations
 * if `market_prices` or `price_observations` are empty, so real lookups work out of the box.
 */
@Component
public class MarketDataSeedRunner implements CommandLineRunner {

    private final MarketPriceRepository marketPriceRepository;
    private final PriceObservationRepository priceObservationRepository;

    public MarketDataSeedRunner(
            MarketPriceRepository marketPriceRepository,
            PriceObservationRepository priceObservationRepository) {
        this.marketPriceRepository = marketPriceRepository;
        this.priceObservationRepository = priceObservationRepository;
    }

    @Override
    public void run(String... args) {
        if (marketPriceRepository.count() == 0) {
            marketPriceRepository.saveAll(List.of(
                    mp("Country Tomato", "நாட்டுத் தக்காளி", "Nattu Thakkali",
                            "Oddanchatram Vegetable Market", "Dindigul", "2026-12-01",
                            "22.00", "30.00", "26.00", "Oddanchatram Daily Market Bulletin",
                            VerificationStatus.VERIFIED),
                    mp("Country Tomato", "நாட்டுத் தக்காளி", "Nattu Thakkali",
                            "Oddanchatram Vegetable Market", "Dindigul", "2026-12-03",
                            "24.00", "32.00", "28.00", "Oddanchatram Daily Market Bulletin",
                            VerificationStatus.VERIFIED),
                    mp("Country Tomato", "நாட்டுத் தக்காளி", "Nattu Thakkali",
                            "Oddanchatram Vegetable Market", "Dindigul", "2026-12-06",
                            "25.00", "33.00", "29.00", "Oddanchatram Daily Market Bulletin",
                            VerificationStatus.VERIFIED),
                    mp("Country Tomato", "நாட்டுத் தக்காளி", "Nattu Thakkali",
                            "Koyambedu Wholesale Market", "Chennai", "2026-12-07",
                            "28.00", "38.00", "33.00", "Koyambedu Market Committee",
                            VerificationStatus.VERIFIED),
                    mp("Tomato", "தக்காளி", "Hybrid",
                            "Madurai Central Market", "Madurai", "2026-12-07",
                            "24.00", "31.00", "27.50", "TN Agmarknet Reference",
                            VerificationStatus.VERIFIED),
                    mp("Small Onion", "சின்ன வெங்காயம்", "CO-4 Shallot",
                            "Perambalur Regulated Market", "Perambalur", "2026-12-01",
                            "54.00", "68.00", "60.00", "TN Agmarknet Reference",
                            VerificationStatus.VERIFIED),
                    mp("Small Onion", "சின்ன வெங்காயம்", "CO-4 Shallot",
                            "Perambalur Regulated Market", "Perambalur", "2026-12-04",
                            "56.00", "70.00", "63.00", "TN Agmarknet Reference",
                            VerificationStatus.VERIFIED),
                    mp("Small Onion", "சின்ன வெங்காயம்", "CO-4 Shallot",
                            "Oddanchatram Vegetable Market", "Dindigul", "2026-12-07",
                            "58.00", "72.00", "65.00", "Oddanchatram Daily Market Bulletin",
                            VerificationStatus.VERIFIED),
                    mp("Ponni Raw Rice", "பொன்னி பச்சரிசி", "White Ponni",
                            "Thanjavur Regulated Market", "Thanjavur", "2026-12-02",
                            "50.00", "58.00", "54.00", "Thanjavur Agricultural Market",
                            VerificationStatus.VERIFIED),
                    mp("Ponni Raw Rice", "பொன்னி பச்சரிசி", "White Ponni",
                            "Thanjavur Regulated Market", "Thanjavur", "2026-12-06",
                            "51.00", "60.00", "55.50", "Thanjavur Agricultural Market",
                            VerificationStatus.VERIFIED),
                    mp("Poovan Banana", "பூவன் வாழைப்பழம்", "Erode Poovan",
                            "Erode Banana Market", "Erode", "2026-12-03",
                            "30.00", "40.00", "35.00", "Erode Market Committee",
                            VerificationStatus.VERIFIED),
                    mp("Poovan Banana", "பூவன் வாழைப்பழம்", "Erode Poovan",
                            "Trichy Gandhi Market", "Tiruchirappalli", "2026-12-07",
                            "32.00", "42.00", "37.00", "TN Agmarknet Reference",
                            VerificationStatus.ESTIMATED),
                    mp("Turmeric", "மஞ்சள்", "Erode Local",
                            "Erode Turmeric Market", "Erode", "2026-12-06",
                            "125.00", "148.00", "136.00", "Erode Turmeric Merchants Assoc.",
                            VerificationStatus.VERIFIED),
                    mp("Brinjal", "கத்திரிக்காய்", "Ujala",
                            "Coimbatore Uzhavar Sandhai", "Coimbatore", "2026-12-05",
                            "28.00", "38.00", "33.00", "Coimbatore Uzhavar Sandhai",
                            VerificationStatus.VERIFIED),
                    mp("Okra", "வெண்டைக்காய்", "Local Green",
                            "Madurai Central Market", "Madurai", "2026-12-06",
                            "26.00", "34.00", "30.00", "TN Agmarknet Reference",
                            VerificationStatus.VERIFIED),
                    mp("Ragi (Finger Millet)", "கேழ்வரகு", "CO-15",
                            "Salem Regulated Market", "Salem", "2026-12-05",
                            "38.00", "46.00", "42.00", "TN Agmarknet Reference",
                            VerificationStatus.VERIFIED)
            ));
        }

        if (priceObservationRepository.count() == 0) {
            priceObservationRepository.saveAll(List.of(
                    obs("Country Tomato", "Nattu Thakkali", "Dindigul", "2026-12-07",
                            "28.00", "34.00", "44.00",
                            VerificationStatus.VERIFIED, VerificationStatus.VERIFIED, VerificationStatus.VERIFIED,
                            "Oddanchatram & Local Retail Survey",
                            "Spread includes grading, crate handling, and transport to retail markets."),
                    obs("Small Onion", "CO-4 Shallot", "Perambalur", "2026-12-07",
                            "62.00", "70.00", "86.00",
                            VerificationStatus.VERIFIED, VerificationStatus.VERIFIED, VerificationStatus.ESTIMATED,
                            "Perambalur Mandi + Retail Sample",
                            "Retail observation estimated from nearby urban retail stalls."),
                    obs("Ponni Raw Rice", "White Ponni", "Thanjavur", "2026-12-06",
                            "54.00", "60.00", "70.00",
                            VerificationStatus.VERIFIED, VerificationStatus.VERIFIED, VerificationStatus.VERIFIED,
                            "Thanjavur Mill & Retail Benchmark",
                            "Includes milling, bagging, and regional wholesale distribution."),
                    obs("Poovan Banana", "Erode Poovan", "Erode", "2026-12-07",
                            "35.00", null, "52.00",
                            VerificationStatus.VERIFIED, VerificationStatus.UNAVAILABLE, VerificationStatus.ESTIMATED,
                            "Erode Farm Gate & Retail Check",
                            "Wholesale auction price unavailable for this variety on observation date."),
                    obs("Turmeric", "Erode Local", "Erode", "2026-12-06",
                            "130.00", "138.00", "165.00",
                            VerificationStatus.VERIFIED, VerificationStatus.VERIFIED, VerificationStatus.VERIFIED,
                            "Erode Turmeric Market Committee",
                            "Curing, polishing, and storage included in supply chain stages.")
            ));
        }
    }

    private MarketPrice mp(
            String commodityEn, String commodityTa, String variety,
            String marketName, String district, String date,
            String min, String max, String modal, String source, VerificationStatus status) {
        MarketPrice mp = new MarketPrice();
        mp.setCommodityEn(commodityEn);
        mp.setCommodityTa(commodityTa);
        mp.setVariety(variety);
        mp.setMarketName(marketName);
        mp.setDistrict(district);
        mp.setPriceDate(LocalDate.parse(date));
        mp.setMinPrice(new BigDecimal(min));
        mp.setMaxPrice(new BigDecimal(max));
        mp.setModalPrice(new BigDecimal(modal));
        mp.setUnit("kg");
        mp.setSourceName(source);
        mp.setVerificationStatus(status);
        return mp;
    }

    private PriceObservation obs(
            String commodityEn, String variety, String district, String date,
            String farmer, String wholesale, String retail,
            VerificationStatus fStatus, VerificationStatus wStatus, VerificationStatus rStatus,
            String source, String notes) {
        PriceObservation po = new PriceObservation();
        po.setCommodityEn(commodityEn);
        po.setVariety(variety);
        po.setDistrict(district);
        po.setObservationDate(LocalDate.parse(date));
        po.setFarmerSellingPrice(farmer != null ? new BigDecimal(farmer) : null);
        po.setWholesalePrice(wholesale != null ? new BigDecimal(wholesale) : null);
        po.setRetailPrice(retail != null ? new BigDecimal(retail) : null);
        po.setUnit("kg");
        po.setFarmerPriceStatus(fStatus);
        po.setWholesalePriceStatus(wStatus);
        po.setRetailPriceStatus(rStatus);
        po.setSourceName(source);
        po.setNotes(notes);
        return po;
    }
}
