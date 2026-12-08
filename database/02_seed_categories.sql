-- Initial Agricultural Product Categories for FarmLink
USE farmlink_db;

INSERT INTO categories (name_en, name_ta, description)
VALUES
  ('Vegetables', 'காய்கறிகள்', 'Fresh daily vegetables such as tomato, onion, brinjal, and okra'),
  ('Fruits', 'பழங்கள்', 'Seasonal fruits such as banana, mango, guava, and papaya'),
  ('Grains & Millets', 'தானியங்கள் & சிறுதானியங்கள்', 'Rice, paddy, ragi, pearl millet, and maize'),
  ('Pulses & Legumes', 'பருப்பு வகைகள்', 'Black gram, green gram, red gram, and groundnut'),
  ('Spices & Herbs', 'நறுமணப் பொருட்கள்', 'Turmeric, red chilli, coriander, and curry leaves')
ON DUPLICATE KEY UPDATE
  name_ta = VALUES(name_ta),
  description = VALUES(description);
