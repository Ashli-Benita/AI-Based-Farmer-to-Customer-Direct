-- Phase 8 & Phase 10 Seed Data: Historical Tamil Nadu Agricultural Market Prices & Price Observations
-- Safe to run multiple times without duplicating seeded records.
USE farmlink_db;

INSERT INTO market_prices (
  commodity_en, commodity_ta, variety, market_name, district, state,
  price_date, min_price, max_price, modal_price, unit, source_name, verification_status
)
SELECT * FROM (
  SELECT 'Country Tomato', 'நாட்டுத் தக்காளி', 'Nattu Thakkali', 'Oddanchatram Vegetable Market', 'Dindigul', 'Tamil Nadu', '2026-12-01', 22.00, 30.00, 26.00, 'kg', 'Oddanchatram Daily Market Bulletin', 'VERIFIED' UNION ALL
  SELECT 'Country Tomato', 'நாட்டுத் தக்காளி', 'Nattu Thakkali', 'Oddanchatram Vegetable Market', 'Dindigul', 'Tamil Nadu', '2026-12-03', 24.00, 32.00, 28.00, 'kg', 'Oddanchatram Daily Market Bulletin', 'VERIFIED' UNION ALL
  SELECT 'Country Tomato', 'நாட்டுத் தக்காளி', 'Nattu Thakkali', 'Oddanchatram Vegetable Market', 'Dindigul', 'Tamil Nadu', '2026-12-06', 25.00, 33.00, 29.00, 'kg', 'Oddanchatram Daily Market Bulletin', 'VERIFIED' UNION ALL
  SELECT 'Country Tomato', 'நாட்டுத் தக்காளி', 'Nattu Thakkali', 'Koyambedu Wholesale Market', 'Chennai', 'Tamil Nadu', '2026-12-07', 28.00, 38.00, 33.00, 'kg', 'Koyambedu Market Committee', 'VERIFIED' UNION ALL
  SELECT 'Tomato', 'தக்காளி', 'Hybrid', 'Madurai Central Market', 'Madurai', 'Tamil Nadu', '2026-12-07', 24.00, 31.00, 27.50, 'kg', 'TN Agmarknet Reference', 'VERIFIED' UNION ALL

  SELECT 'Small Onion', 'சின்ன வெங்காயம்', 'CO-4 Shallot', 'Perambalur Regulated Market', 'Perambalur', 'Tamil Nadu', '2026-12-01', 54.00, 68.00, 60.00, 'kg', 'TN Agmarknet Reference', 'VERIFIED' UNION ALL
  SELECT 'Small Onion', 'சின்ன வெங்காயம்', 'CO-4 Shallot', 'Perambalur Regulated Market', 'Perambalur', 'Tamil Nadu', '2026-12-04', 56.00, 70.00, 63.00, 'kg', 'TN Agmarknet Reference', 'VERIFIED' UNION ALL
  SELECT 'Small Onion', 'சின்ன வெங்காயம்', 'CO-4 Shallot', 'Oddanchatram Vegetable Market', 'Dindigul', 'Tamil Nadu', '2026-12-07', 58.00, 72.00, 65.00, 'kg', 'Oddanchatram Daily Market Bulletin', 'VERIFIED' UNION ALL
  SELECT 'Big Onion', 'பெரிய வெங்காயம்', 'Bellary', 'Koyambedu Wholesale Market', 'Chennai', 'Tamil Nadu', '2026-12-07', 38.00, 48.00, 43.00, 'kg', 'Koyambedu Market Committee', 'VERIFIED' UNION ALL

  SELECT 'Ponni Raw Rice', 'பொன்னி பச்சரிசி', 'White Ponni', 'Thanjavur Regulated Market', 'Thanjavur', 'Tamil Nadu', '2026-12-02', 50.00, 58.00, 54.00, 'kg', 'Thanjavur Agricultural Market', 'VERIFIED' UNION ALL
  SELECT 'Ponni Raw Rice', 'பொன்னி பச்சரிசி', 'White Ponni', 'Thanjavur Regulated Market', 'Thanjavur', 'Tamil Nadu', '2026-12-06', 51.00, 60.00, 55.50, 'kg', 'Thanjavur Agricultural Market', 'VERIFIED' UNION ALL

  SELECT 'Poovan Banana', 'பூவன் வாழைப்பழம்', 'Erode Poovan', 'Erode Banana Market', 'Erode', 'Tamil Nadu', '2026-12-03', 30.00, 40.00, 35.00, 'kg', 'Erode Market Committee', 'VERIFIED' UNION ALL
  SELECT 'Poovan Banana', 'பூவன் வாழைப்பழம்', 'Erode Poovan', 'Trichy Gandhi Market', 'Tiruchirappalli', 'Tamil Nadu', '2026-12-07', 32.00, 42.00, 37.00, 'kg', 'TN Agmarknet Reference', 'ESTIMATED' UNION ALL

  SELECT 'Brinjal', 'கத்திரிக்காய்', 'Ujala', 'Coimbatore Uzhavar Sandhai', 'Coimbatore', 'Tamil Nadu', '2026-12-05', 28.00, 38.00, 33.00, 'kg', 'Coimbatore Uzhavar Sandhai', 'VERIFIED' UNION ALL
  SELECT 'Okra', 'வெண்டைக்காய்', 'Local Green', 'Madurai Central Market', 'Madurai', 'Tamil Nadu', '2026-12-06', 26.00, 34.00, 30.00, 'kg', 'TN Agmarknet Reference', 'VERIFIED' UNION ALL
  SELECT 'Turmeric', 'மஞ்சள்', 'Erode Local', 'Erode Turmeric Market', 'Erode', 'Tamil Nadu', '2026-12-06', 125.00, 148.00, 136.00, 'kg', 'Erode Turmeric Merchants Assoc.', 'VERIFIED' UNION ALL
  SELECT 'Ragi (Finger Millet)', 'கேழ்வரகு', 'CO-15', 'Salem Regulated Market', 'Salem', 'Tamil Nadu', '2026-12-05', 38.00, 46.00, 42.00, 'kg', 'TN Agmarknet Reference', 'VERIFIED' UNION ALL
  SELECT 'Groundnut', 'நிலக்கடலை', 'TMV-7', 'Villupuram Regulated Market', 'Villupuram', 'Tamil Nadu', '2026-12-05', 82.00, 96.00, 89.00, 'kg', 'TN Agmarknet Reference', 'ESTIMATED'
) AS tmp
WHERE NOT EXISTS (SELECT 1 FROM market_prices LIMIT 1);

INSERT INTO price_observations (
  product_id, commodity_en, variety, district, observation_date,
  farmer_selling_price, wholesale_price, retail_price, unit,
  farmer_price_status, wholesale_price_status, retail_price_status,
  source_name, notes
)
SELECT * FROM (
  SELECT NULL, 'Country Tomato', 'Nattu Thakkali', 'Dindigul', '2026-12-07', 28.00, 34.00, 44.00, 'kg', 'VERIFIED', 'VERIFIED', 'VERIFIED', 'Oddanchatram & Local Retail Survey', 'Spread includes grading, crate handling, and transport to retail markets.' UNION ALL
  SELECT NULL, 'Small Onion', 'CO-4 Shallot', 'Perambalur', '2026-12-07', 62.00, 70.00, 86.00, 'kg', 'VERIFIED', 'VERIFIED', 'ESTIMATED', 'Perambalur Mandi + Retail Sample', 'Retail observation estimated from nearby urban retail stalls.' UNION ALL
  SELECT NULL, 'Ponni Raw Rice', 'White Ponni', 'Thanjavur', '2026-12-06', 54.00, 60.00, 70.00, 'kg', 'VERIFIED', 'VERIFIED', 'VERIFIED', 'Thanjavur Mill & Retail Benchmark', 'Includes milling, bagging, and regional wholesale distribution.' UNION ALL
  SELECT NULL, 'Poovan Banana', 'Erode Poovan', 'Erode', '2026-12-07', 35.00, NULL, 52.00, 'kg', 'VERIFIED', 'UNAVAILABLE', 'ESTIMATED', 'Erode Farm Gate & Retail Check', 'Wholesale auction price unavailable for this variety on observation date.' UNION ALL
  SELECT NULL, 'Turmeric', 'Erode Local', 'Erode', '2026-12-06', 130.00, 138.00, 165.00, 'kg', 'VERIFIED', 'VERIFIED', 'VERIFIED', 'Erode Turmeric Market Committee', 'Curing, polishing, and storage included in supply chain stages.'
) AS tmp_obs
WHERE NOT EXISTS (SELECT 1 FROM price_observations LIMIT 1);
