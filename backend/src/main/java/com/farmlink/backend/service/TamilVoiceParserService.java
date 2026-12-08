package com.farmlink.backend.service;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Service;

/**
 * Rule-based Tamil (`ta-IN`), Tanglish, and English agricultural NLU parser.
 * Extracts farmer intent, commodity, quantity, unit, and expected selling price.
 */
@Service
public class TamilVoiceParserService {

    public record CommodityMatch(
            String nameEn,
            String nameTa,
            String categoryNameEn,
            String defaultUnit
    ) {
    }

    public record ParsedVoiceResult(
            String detectedIntent,
            CommodityMatch commodity,
            BigDecimal quantity,
            String unit,
            BigDecimal price,
            boolean requiresPriceInput,
            String confirmationPromptTa,
            String confirmationPromptEn,
            String spokenResponseTa
    ) {
    }

    private record CommodityKeyword(String keyword, CommodityMatch match) {
    }

    // Ordered longest/most-specific keywords first to avoid partial matches.
    private static final List<CommodityKeyword> COMMODITY_DICTIONARY = List.of(
            new CommodityKeyword("நாட்டுத் தக்காளி",
                    new CommodityMatch("Country Tomato", "நாட்டுத் தக்காளி", "Vegetables", "kg")),
            new CommodityKeyword("நாட்டு தக்காளி",
                    new CommodityMatch("Country Tomato", "நாட்டுத் தக்காளி", "Vegetables", "kg")),
            new CommodityKeyword("country tomato",
                    new CommodityMatch("Country Tomato", "நாட்டுத் தக்காளி", "Vegetables", "kg")),
            new CommodityKeyword("தக்காளி",
                    new CommodityMatch("Tomato", "தக்காளி", "Vegetables", "kg")),
            new CommodityKeyword("thakkali",
                    new CommodityMatch("Tomato", "தக்காளி", "Vegetables", "kg")),
            new CommodityKeyword("tomato",
                    new CommodityMatch("Tomato", "தக்காளி", "Vegetables", "kg")),

            new CommodityKeyword("சின்ன வெங்காயம்",
                    new CommodityMatch("Small Onion", "சின்ன வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("small onion",
                    new CommodityMatch("Small Onion", "சின்ன வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("shallot",
                    new CommodityMatch("Small Onion", "சின்ன வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("பெரிய வெங்காயம்",
                    new CommodityMatch("Big Onion", "பெரிய வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("வெங்காயம்",
                    new CommodityMatch("Onion", "வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("vengayam",
                    new CommodityMatch("Onion", "வெங்காயம்", "Vegetables", "kg")),
            new CommodityKeyword("onion",
                    new CommodityMatch("Onion", "வெங்காயம்", "Vegetables", "kg")),

            new CommodityKeyword("கத்திரிக்காய்",
                    new CommodityMatch("Brinjal", "கத்திரிக்காய்", "Vegetables", "kg")),
            new CommodityKeyword("கத்தரிக்காய்",
                    new CommodityMatch("Brinjal", "கத்திரிக்காய்", "Vegetables", "kg")),
            new CommodityKeyword("brinjal",
                    new CommodityMatch("Brinjal", "கத்திரிக்காய்", "Vegetables", "kg")),
            new CommodityKeyword("வெண்டைக்காய்",
                    new CommodityMatch("Okra", "வெண்டைக்காய்", "Vegetables", "kg")),
            new CommodityKeyword("okra",
                    new CommodityMatch("Okra", "வெண்டைக்காய்", "Vegetables", "kg")),
            new CommodityKeyword("உருளைக்கிழங்கு",
                    new CommodityMatch("Potato", "உருளைக்கிழங்கு", "Vegetables", "kg")),
            new CommodityKeyword("potato",
                    new CommodityMatch("Potato", "உருளைக்கிழங்கு", "Vegetables", "kg")),

            new CommodityKeyword("பூவன் வாழை",
                    new CommodityMatch("Poovan Banana", "பூவன் வாழைப்பழம்", "Fruits", "kg")),
            new CommodityKeyword("வாழைப்பழம்",
                    new CommodityMatch("Banana", "வாழைப்பழம்", "Fruits", "kg")),
            new CommodityKeyword("வாழை",
                    new CommodityMatch("Banana", "வாழைப்பழம்", "Fruits", "bunch")),
            new CommodityKeyword("banana",
                    new CommodityMatch("Banana", "வாழைப்பழம்", "Fruits", "kg")),
            new CommodityKeyword("மாம்பழம்",
                    new CommodityMatch("Mango", "மாம்பழம்", "Fruits", "kg")),
            new CommodityKeyword("mango",
                    new CommodityMatch("Mango", "மாம்பழம்", "Fruits", "kg")),
            new CommodityKeyword("பப்பாளி",
                    new CommodityMatch("Papaya", "பப்பாளி", "Fruits", "kg")),
            new CommodityKeyword("papaya",
                    new CommodityMatch("Papaya", "பப்பாளி", "Fruits", "kg")),

            new CommodityKeyword("பொன்னி அரிசி",
                    new CommodityMatch("Ponni Raw Rice", "பொன்னி அரிசி", "Grains & Millets", "kg")),
            new CommodityKeyword("பச்சரிசி",
                    new CommodityMatch("Ponni Raw Rice", "பொன்னி பச்சரிசி", "Grains & Millets", "kg")),
            new CommodityKeyword("அரிசி",
                    new CommodityMatch("Rice", "அரிசி", "Grains & Millets", "kg")),
            new CommodityKeyword("நெல்",
                    new CommodityMatch("Paddy", "நெல்", "Grains & Millets", "kg")),
            new CommodityKeyword("rice",
                    new CommodityMatch("Rice", "அரிசி", "Grains & Millets", "kg")),
            new CommodityKeyword("கேழ்வரகு",
                    new CommodityMatch("Ragi (Finger Millet)", "கேழ்வரகு", "Grains & Millets", "kg")),
            new CommodityKeyword("ராகி",
                    new CommodityMatch("Ragi (Finger Millet)", "கேழ்வரகு", "Grains & Millets", "kg")),
            new CommodityKeyword("ragi",
                    new CommodityMatch("Ragi (Finger Millet)", "கேழ்வரகு", "Grains & Millets", "kg")),
            new CommodityKeyword("கம்பு",
                    new CommodityMatch("Pearl Millet", "கம்பு", "Grains & Millets", "kg")),
            new CommodityKeyword("சோளம்",
                    new CommodityMatch("Maize", "சோளம்", "Grains & Millets", "kg")),
            new CommodityKeyword("maize",
                    new CommodityMatch("Maize", "சோளம்", "Grains & Millets", "kg")),

            new CommodityKeyword("உளுந்து",
                    new CommodityMatch("Black Gram", "உளுந்து", "Pulses & Legumes", "kg")),
            new CommodityKeyword("பச்சைப்பயறு",
                    new CommodityMatch("Green Gram", "பச்சைப்பயறு", "Pulses & Legumes", "kg")),
            new CommodityKeyword("பாசிப்பயறு",
                    new CommodityMatch("Green Gram", "பாசிப்பயறு", "Pulses & Legumes", "kg")),
            new CommodityKeyword("நிலக்கடலை",
                    new CommodityMatch("Groundnut", "நிலக்கடலை", "Pulses & Legumes", "kg")),
            new CommodityKeyword("வேர்க்கடலை",
                    new CommodityMatch("Groundnut", "வேர்க்கடலை", "Pulses & Legumes", "kg")),
            new CommodityKeyword("groundnut",
                    new CommodityMatch("Groundnut", "நிலக்கடலை", "Pulses & Legumes", "kg")),

            new CommodityKeyword("மஞ்சள்",
                    new CommodityMatch("Turmeric", "மஞ்சள்", "Spices & Herbs", "kg")),
            new CommodityKeyword("turmeric",
                    new CommodityMatch("Turmeric", "மஞ்சள்", "Spices & Herbs", "kg")),
            new CommodityKeyword("மிளகாய்",
                    new CommodityMatch("Red Chilli", "மிளகாய்", "Spices & Herbs", "kg")),
            new CommodityKeyword("chilli",
                    new CommodityMatch("Red Chilli", "மிளகாய்", "Spices & Herbs", "kg")),
            new CommodityKeyword("கொத்தமல்லி",
                    new CommodityMatch("Coriander", "கொத்தமல்லி", "Spices & Herbs", "bunch")),
            new CommodityKeyword("coriander",
                    new CommodityMatch("Coriander", "கொத்தமல்லி", "Spices & Herbs", "bunch"))
    );

    private static final Map<String, String> UNIT_ALIASES = new LinkedHashMap<>();
    static {
        UNIT_ALIASES.put("கிலோகிராம்", "kg");
        UNIT_ALIASES.put("கிலோ", "kg");
        UNIT_ALIASES.put("kg", "kg");
        UNIT_ALIASES.put("kgs", "kg");
        UNIT_ALIASES.put("kilo", "kg");
        UNIT_ALIASES.put("குவிண்டால்", "quintal");
        UNIT_ALIASES.put("quintal", "quintal");
        UNIT_ALIASES.put("மூட்டை", "bag");
        UNIT_ALIASES.put("பை", "bag");
        UNIT_ALIASES.put("bag", "bag");
        UNIT_ALIASES.put("bags", "bag");
        UNIT_ALIASES.put("தார்", "bunch");
        UNIT_ALIASES.put("கொத்து", "bunch");
        UNIT_ALIASES.put("bunch", "bunch");
        UNIT_ALIASES.put("டஜன்", "dozen");
        UNIT_ALIASES.put("dozen", "dozen");
        UNIT_ALIASES.put("லிட்டர்", "litre");
        UNIT_ALIASES.put("litre", "litre");
        UNIT_ALIASES.put("liter", "litre");
    }

    private static final Pattern QTY_UNIT_PATTERN = Pattern.compile(
            "(\\d+(?:\\.\\d+)?)\\s*(கிலோகிராம்|கிலோ|குவிண்டால்|மூட்டை|பை|தார்|கொத்து|டஜன்|லிட்டர்|kgs?|kilo|quintal|bags?|bunch|dozen|lit(?:re|er))",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private static final Pattern PRICE_AFTER_PATTERN = Pattern.compile(
            "(\\d+(?:\\.\\d+)?)\\s*(?:ரூபாய(?:்க்கு)?|ரூ\\.?|rupees?|rs\\.?|₹)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private static final Pattern PRICE_BEFORE_PATTERN = Pattern.compile(
            "(?:₹|rs\\.?|ரூ\\.?|விலை|price|rate)\\s*[:=-]?\\s*(\\d+(?:\\.\\d+)?)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);

    private static final Pattern GENERIC_NUMBER_PATTERN = Pattern.compile("(\\d+(?:\\.\\d+)?)");

    public ParsedVoiceResult parse(String rawTranscript) {
        String text = rawTranscript == null ? "" : rawTranscript.trim();
        String lower = text.toLowerCase(Locale.ROOT);

        CommodityMatch commodity = findCommodity(lower);

        // Extract quantity + unit first and track span so price extraction doesn't reuse the same digits
        BigDecimal quantity = null;
        String unit = commodity != null ? commodity.defaultUnit() : "kg";
        String textWithoutQuantity = text;

        Matcher qtyMatcher = QTY_UNIT_PATTERN.matcher(text);
        if (qtyMatcher.find()) {
            quantity = new BigDecimal(qtyMatcher.group(1));
            String rawUnit = qtyMatcher.group(2).toLowerCase(Locale.ROOT);
            unit = UNIT_ALIASES.getOrDefault(rawUnit, "kg");
            textWithoutQuantity = text.substring(0, qtyMatcher.start()) + " "
                    + text.substring(qtyMatcher.end());
        }

        BigDecimal price = extractPrice(textWithoutQuantity);

        String intent = detectIntent(lower, commodity, quantity);

        if ("VIEW_MY_LISTINGS".equals(intent)) {
            return new ParsedVoiceResult(
                    intent,
                    null,
                    null,
                    null,
                    null,
                    false,
                    "உங்கள் விவசாயப் பட்டியலைப் பார்க்க விரும்புகிறீர்களா?",
                    "Would you like to view your farm produce listings?",
                    "உங்கள் தற்போதைய விளைபொருள் பட்டியல் விவரங்கள் கீழே காட்டப்படுகின்றன.");
        }

        if ("CHECK_MARKET_PRICE".equals(intent)) {
            String cropTa = commodity != null ? commodity.nameTa() : "விளைபொருள்";
            String cropEn = commodity != null ? commodity.nameEn() : "commodity";
            return new ParsedVoiceResult(
                    intent,
                    commodity,
                    quantity,
                    unit,
                    price,
                    false,
                    cropTa + " சந்தை விலை விவரத்தைப் பார்க்க AI விலை வழிகாட்டல் பக்கத்திற்கு செல்லலாம்.",
                    "Open the AI Price Recommendation module (Phases 8-9) to inspect verified market prices for "
                            + cropEn + ".",
                    cropTa + " சந்தை விலை வழிகாட்டல் தகவல் தயாராக உள்ளது. முழு சந்தை தரவு கட்டம் எட்டு மற்றும் ஒன்பதில் இணைக்கப்படும்.");
        }

        if ("CREATE_LISTING".equals(intent) && commodity != null && quantity != null) {
            boolean needsPrice = (price == null);
            String priceTextTa = needsPrice
                    ? "எதிர்பார்க்கப்படும் விலை குறிப்பிடப்படவில்லை; கீழே உள்ளிட்டு உறுதிப்படுத்தவும்."
                    : String.format("விலை ₹%s/%s என அடையாளம் காணப்பட்டது.",
                            price.stripTrailingZeros().toPlainString(), unit);

            String promptTa = String.format(
                    "%s %s %s விற்பனைக்குப் பட்டியலிடவா? %s",
                    quantity.stripTrailingZeros().toPlainString(),
                    unit,
                    commodity.nameTa(),
                    priceTextTa);

            String promptEn = needsPrice
                    ? String.format(
                            "List %s %s of %s (%s)? Please enter your expected price per %s and confirm before saving.",
                            quantity.stripTrailingZeros().toPlainString(), unit,
                            commodity.nameEn(), commodity.nameTa(), unit)
                    : String.format(
                            "Confirm listing %s %s of %s (%s) at ₹%s per %s?",
                            quantity.stripTrailingZeros().toPlainString(), unit,
                            commodity.nameEn(), commodity.nameTa(),
                            price.stripTrailingZeros().toPlainString(), unit);

            String spokenTa = needsPrice
                    ? String.format(
                            "%s %s %s விற்பனைக்கு உள்ளது எனப் புரிந்தது. தயவுசெய்து எதிர்பார்க்கப்படும் விலையை உள்ளிட்டு உறுதிப்படுத்தவும்.",
                            quantity.stripTrailingZeros().toPlainString(), unit, commodity.nameTa())
                    : String.format(
                            "%s %s %s, %s ரூபாய் விலையில் பட்டியலிடவா? உறுதிப்படுத்தவும்.",
                            quantity.stripTrailingZeros().toPlainString(), unit,
                            commodity.nameTa(), price.stripTrailingZeros().toPlainString());

            return new ParsedVoiceResult(
                    "CREATE_LISTING",
                    commodity,
                    quantity,
                    unit,
                    price,
                    needsPrice,
                    promptTa,
                    promptEn,
                    spokenTa);
        }

        return new ParsedVoiceResult(
                "UNKNOWN",
                commodity,
                quantity,
                unit,
                price,
                true,
                "பொருள் பெயர் மற்றும் அளவைத் தெளிவாகக் கூறவும். உதாரணம்: \"என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.\"",
                "Could not identify both crop name and quantity. Try: \"என்னிடம் 50 கிலோ தக்காளி விற்பனைக்கு உள்ளது.\"",
                "மன்னிக்கவும், பொருளின் பெயர் மற்றும் அளவை மீண்டும் தெளிவாகக் கூறவும்.");
    }

    private CommodityMatch findCommodity(String lowerText) {
        for (CommodityKeyword entry : COMMODITY_DICTIONARY) {
            if (lowerText.contains(entry.keyword().toLowerCase(Locale.ROOT))) {
                return entry.match();
            }
        }
        return null;
    }

    private BigDecimal extractPrice(String textWithoutQuantity) {
        Matcher afterMatcher = PRICE_AFTER_PATTERN.matcher(textWithoutQuantity);
        if (afterMatcher.find()) {
            return new BigDecimal(afterMatcher.group(1));
        }
        Matcher beforeMatcher = PRICE_BEFORE_PATTERN.matcher(textWithoutQuantity);
        if (beforeMatcher.find()) {
            return new BigDecimal(beforeMatcher.group(1));
        }
        return null;
    }

    private String detectIntent(String lowerText, CommodityMatch commodity, BigDecimal quantity) {
        if (lowerText.contains("என் பட்டியல்") || lowerText.contains("my listing")
                || lowerText.contains("my products") || lowerText.contains("பட்டியல்கள்")) {
            return "VIEW_MY_LISTINGS";
        }
        if ((lowerText.contains("விலை என்ன") || lowerText.contains("சந்தை விலை")
                || lowerText.contains("market price") || lowerText.contains("price today"))
                && !lowerText.contains("விற்பனைக்கு") && !lowerText.contains("விற்க")) {
            return "CHECK_MARKET_PRICE";
        }
        if (commodity != null && quantity != null) {
            return "CREATE_LISTING";
        }
        // Fallback: if commodity is present with selling keywords and a plain number
        if (commodity != null && (lowerText.contains("விற்பனை") || lowerText.contains("sell"))) {
            Matcher num = GENERIC_NUMBER_PATTERN.matcher(lowerText);
            if (num.find()) {
                return "CREATE_LISTING";
            }
        }
        return "UNKNOWN";
    }
}
