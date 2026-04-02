# Quick Start Guide - WePay Sync

## 🚀 เริ่มต้นใช้งานภายใน 5 นาที

## ✨ สคริปต์นี้สร้าง Game/Card อัตโนมัติ!

**ไม่ต้องเตรียมข้อมูลในฐานข้อมูลก่อน!** สคริปต์จะสร้าง `Game` และ `Card` ใหม่อัตโนมัติถ้ายังไม่มีในระบบ

### วิธีใช้งานแบบง่าย:

```bash
# 1. ติดตั้ง dependencies
npm install



# 2. รัน sync
npm run sync:wepay
```

สคริปต์จะ:
- ✅ สร้าง Game ใหม่สำหรับ **gtopup** (เติมเกม) ที่ยังไม่มี
- ✅ สร้าง Card ใหม่สำหรับ **mtopup** (เติมเงินมือถือ), **billpay** (ชำระบิล), **cashcard** (บัตรเงินสด) ที่ยังไม่มี
- ✅ สร้าง Package/CardOption ใหม่อัตโนมัติ
- ✅ อัปเดตข้อมูลที่มีอยู่แล้ว

---

## 📚 (Optional) เตรียมข้อมูลล่วงหน้า

หากต้องการควบคุม icon และ description เอง สามารถสร้างข้อมูลล่วงหน้าได้:

### ขั้นตอนที่ 1: เตรียมข้อมูลในฐานข้อมูล

#### สร้าง Game สำหรับเติมเงินมือถือ (mtopup)

```sql
-- สร้าง Game: เติมเงิน AIS
INSERT INTO game (id, name, icon, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'เติมเงิน AIS', 
  '/icons/ais.png', 
  true,
  NOW(),
  NOW()
);

-- สร้าง Package ตัวอย่าง (จะถูก sync อัตโนมัติ)
INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'เติมเงิน AIS'),
  '12CALL', -- company_id จาก WePay
  'เติมเงิน AIS 10 บาท',
  10,
  10,
  10,
  10,
  0,
  true,
  NOW(),
  NOW()
);
```

#### สร้าง Game สำหรับเติมเกม (gtopup)

```sql
-- สร้าง Game: Garena RoV
INSERT INTO game (id, name, icon, "isPlayerId", "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Garena RoV', 
  '/icons/rov.png',
  true, -- ต้องใส่ Player ID
  true,
  NOW(),
  NOW()
);

-- สร้าง Package ตัวอย่าง
INSERT INTO package (
  id, "gameId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM game WHERE name = 'Garena RoV'),
  'ROVTH', -- company_id จาก WePay
  'ROV 100 เพชร',
  35,
  35,
  35,
  35,
  0,
  true,
  NOW(),
  NOW()
);
```

#### สร้าง Card สำหรับบัตรเติมเงิน (cashcard)

```sql
-- สร้าง Card: Garena Cash
INSERT INTO card (id, name, icon, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'Garena Cash Card', 
  '/icons/garena.png', 
  true,
  NOW(),
  NOW()
);

-- สร้าง CardOption ตัวอย่าง
INSERT INTO card_option (
  id, "cardId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'Garena Cash Card'),
  'GARENA', -- company_id จาก WePay
  'Garena 50 Shell',
  50,
  55, -- cost + fee
  55,
  55,
  0,
  true,
  NOW(),
  NOW()
);
```

#### สร้าง Card สำหรับชำระบิล (billpay)

```sql
-- สร้าง Card: TrueMoney Wallet
INSERT INTO card (id, name, icon, "isActive", "createdAt", "updatedAt") 
VALUES (
  gen_random_uuid(), 
  'TrueMoney Wallet', 
  '/icons/truemoney.png', 
  true,
  NOW(),
  NOW()
);

-- สร้าง CardOption ตัวอย่าง
INSERT INTO card_option (
  id, "cardId", "gameCode", name, cost, price, "priceVip", "priceAgent", 
  sort, "isActive", "createdAt", "updatedAt"
) 
VALUES (
  gen_random_uuid(),
  (SELECT id FROM card WHERE name = 'TrueMoney Wallet'),
  'TMW', -- company_id จาก WePay
  'TrueMoney 50 บาท',
  50,
  55,
  55,
  55,
  0,
  true,
  NOW(),
  NOW()
);
```

---

### ขั้นตอนที่ 2: รัน Sync Script

```bash
npm install
npm run sync:wepay
```

---

### ขั้นตอนที่ 3: ตรวจสอบผลลัพธ์

```bash
# ดูจำนวน Games
psql -U postgres -d your_database -c "SELECT COUNT(*) FROM game WHERE \"isActive\" = true;"

# ดูจำนวน Packages
psql -U postgres -d your_database -c "SELECT COUNT(*) FROM package WHERE \"isActive\" = true;"

# ดูจำนวน Cards
psql -U postgres -d your_database -c "SELECT COUNT(*) FROM card WHERE \"isActive\" = true;"

# ดูจำนวน Card Options
psql -U postgres -d your_database -c "SELECT COUNT(*) FROM card_option WHERE \"isActive\" = true;"
```

---

## 📋 Checklist

- [ ] ติดตั้ง dependencies (`npm install`)
- [ ] ตรวจสอบว่า Database connection ใช้งานได้
- [ ] สร้าง Game/Card พร้อม Package/CardOption ที่มี `gameCode` ตรงกับ WePay
- [ ] รัน sync script (`npm run sync:wepay`)
- [ ] ตรวจสอบผลลัพธ์ในฐานข้อมูล
- [ ] ทดสอบการซื้อสินค้าในระบบ

---

## 💡 Tips

### 1. หา company_id จาก WePay API

```bash
curl https://wepay.in.th/comp_export.php?json | jq '.data.mtopup[] | {company_id, company_name}'
```

### 2. ตรวจสอบว่า gameCode ตรงกันหรือไม่

```sql
SELECT 
  g.name as game_name,
  p."gameCode",
  COUNT(*) as package_count
FROM game g
LEFT JOIN package p ON p."gameId" = g.id
GROUP BY g.id, g.name, p."gameCode"
ORDER BY g.name;
```

### 3. อัปเดตราคาทั้งหมดจาก cost

```sql
-- อัปเดตราคาให้เท่ากับ cost + margin
UPDATE package 
SET 
  price = cost + 5,
  "priceVip" = cost + 5,
  "priceAgent" = cost + 5
WHERE "gameCode" IS NOT NULL;

UPDATE card_option 
SET 
  price = cost + 5,
  "priceVip" = cost + 5,
  "priceAgent" = cost + 5
WHERE "gameCode" IS NOT NULL;
```

---

## ⚠️ Troubleshooting

### ปัญหา: ไม่พบ Game/Card
```
⚠️  No game found for company_id: 12CALL
```
**วิธีแก้**: ตรวจสอบว่ามี Package/CardOption ที่มี `gameCode = "12CALL"` หรือไม่

### ปัญหา: Database connection error
```
Error in PostgreSQL connection: Error { kind: Closed, cause: None }
```
**วิธีแก้**: ตรวจสอบ `DATABASE_URL` ใน `.env` และตรวจสอบว่า Database server ทำงานอยู่

### ปัญหา: fetch failed
```
❌ Failed to fetch WePay data
```
**วิธีแก้**: ตรวจสอบ internet connection หรือทดสอบ API ด้วย curl:
```bash
curl https://wepay.in.th/comp_export.php?json
```

---

## 📞 ต้องการความช่วยเหลือ?

1. อ่านคู่มือฉบับเต็มที่ `scripts/README.md`
2. ตรวจสอบตัวอย่างโครงสร้างข้อมูลที่ `scripts/wepay-example.json`
3. ตรวจสอบ code ที่ `scripts/sync-wepay-products.ts`
