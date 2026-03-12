-- ========================================
-- WePay Sample Data Seeds
-- ========================================
-- สร้างข้อมูลตัวอย่างสำหรับทดสอบ sync WePay
-- ใช้กับ PostgreSQL

-- ========================================
-- 1. Mobile Topup Games (mtopup)
-- ========================================

-- เติมเงิน AIS
INSERT INTO game (id, name, icon, description, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'เติมเงิน AIS', 
  '/icons/ais.png',
  'เติมเงินมือถือ AIS ทุกเครือข่าย รวดเร็วทันใจ',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'เติมเงิน AIS' LIMIT 1),
  '12CALL',
  'เติมเงิน AIS 10 บาท',
  10, 10, 10, 10, 0, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- เติมเงิน DTAC
INSERT INTO game (id, name, icon, description, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'เติมเงิน DTAC', 
  '/icons/dtac.png',
  'เติมเงินมือถือ DTAC Happy ทุกเครือข่าย',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'เติมเงิน DTAC' LIMIT 1),
  'HAPPY',
  'เติมเงิน DTAC 10 บาท',
  10, 10, 10, 10, 0, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ========================================
-- 2. Game Topup Games (gtopup)
-- ========================================

-- Garena RoV
INSERT INTO game (id, name, icon, description, "isPlayerId", "playerFieldName", "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Garena RoV', 
  '/icons/rov.png',
  'เติมเพชร RoV Thailand รวดเร็วทันใจ',
  true,
  'Player ID',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'Garena RoV' LIMIT 1),
  'ROVTH',
  'ROV 100 เพชร',
  35, 38, 36, 35, 0, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- Garena Free Fire
INSERT INTO game (id, name, icon, description, "isPlayerId", "playerFieldName", "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Garena Free Fire', 
  '/icons/freefire.png',
  'เติมเพชร Free Fire รวดเร็วทันใจ',
  true,
  'Player ID',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'Garena Free Fire' LIMIT 1),
  'FREEFIRE',
  'Free Fire 100 เพชร',
  25, 28, 26, 25, 0, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ========================================
-- 3. Cash Cards (cashcard)
-- ========================================

-- Garena Cash Card
INSERT INTO card (id, name, icon, description, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Garena Cash Card', 
  '/icons/garena-shell.png',
  'บัตรเงินสด Garena สำหรับเติมเกม',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO card_option (
  id, "cardId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'Garena Cash Card' LIMIT 1),
  'GARENA',
  'Garena 50 Shell',
  50, 55, 52, 50, 0, true, NOW(), NOW()
),
(
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'Garena Cash Card' LIMIT 1),
  'GARENA',
  'Garena 100 Shell',
  100, 105, 102, 100, 1, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- Steam Wallet
INSERT INTO card (id, name, icon, description, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Steam Wallet', 
  '/icons/steam.png',
  'บัตรเติมเงิน Steam Wallet',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO card_option (
  id, "cardId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'Steam Wallet' LIMIT 1),
  'STEAM',
  'Steam 100 บาท',
  100, 110, 105, 100, 0, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ========================================
-- 4. Bill Payment Cards (billpay)
-- ========================================

-- TrueMoney Wallet
INSERT INTO card (id, name, icon, description, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'TrueMoney Wallet', 
  '/icons/truemoney.png',
  'เติมเงิน TrueMoney Wallet ทันใจ',
  true,
  NOW(),
  NOW()
) ON CONFLICT DO NOTHING;

INSERT INTO card_option (
  id, "cardId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'TrueMoney Wallet' LIMIT 1),
  'TMW',
  'TrueMoney 50 บาท',
  50, 55, 52, 50, 0, true, NOW(), NOW()
),
(
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'TrueMoney Wallet' LIMIT 1),
  'TMW',
  'TrueMoney 100 บาท',
  100, 105, 102, 100, 1, true, NOW(), NOW()
) ON CONFLICT DO NOTHING;

-- ========================================
-- สรุปข้อมูลที่สร้าง
-- ========================================

SELECT '=== Games Created ===' as status;
SELECT id, name, "gameCode" FROM (
  SELECT g.id, g.name, p."gameCode" 
  FROM game g 
  LEFT JOIN package p ON p."gameId" = g.id 
  WHERE g."isActive" = true
  GROUP BY g.id, g.name, p."gameCode"
) AS games WHERE "gameCode" IS NOT NULL;

SELECT '=== Packages Created ===' as status;
SELECT COUNT(*) as total FROM package WHERE "isActive" = true;

SELECT '=== Cards Created ===' as status;
SELECT id, name, "gameCode" FROM (
  SELECT c.id, c.name, co."gameCode" 
  FROM card c 
  LEFT JOIN card_option co ON co."cardId" = c.id 
  WHERE c."isActive" = true
  GROUP BY c.id, c.name, co."gameCode"
) AS cards WHERE "gameCode" IS NOT NULL;

SELECT '=== Card Options Created ===' as status;
SELECT COUNT(*) as total FROM card_option WHERE "isActive" = true;

-- ========================================
-- หมายเหตุ:
-- - รันไฟล์นี้ก่อนการใช้งาน sync script
-- - ตรวจสอบว่า gameCode ตรงกับ company_id จาก WePay
-- - หลังจาก seed แล้วให้รัน: npm run sync:wepay
-- ========================================
