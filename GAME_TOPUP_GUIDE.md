# คู่มือระบบเติมเกมและบัตรเติมเงิน

## 📋 สารบัญ

1. [ภาพรวมระบบ](#ภาพรวมระบบ)
2. [การตั้งค่าเริ่มต้น](#การตั้งค่าเริ่มต้น)
3. [โครงสร้างระบบ](#โครงสร้างระบบ)
4. [API Endpoints](#api-endpoints)
5. [Wepay Integration](#wepay-integration)
6. [ฟีเจอร์หลัก](#ฟีเจอร์หลัก)
7. [Security Features](#security-features)

---

## 🎮 ภาพรวมระบบ

ระบบนี้ประกอบด้วย 2 ระบบหลัก:

### 1. ระบบเติมเกม (Game Top-up System)
- รองรับการเติมเกมออนไลน์หลายเกม
- รองรับทั้ง Package เดี่ยวและ Mix Package (หลายแพ็คเกจรวมกัน)
- รองรับ Server selection (สำหรับเกมที่มีหลาย Server)
- รองรับ Player ID input (กรอก UID, Game ID, etc.)
- ส่งคำขอไปยัง Wepay API อัตโนมัติ
- รับ Callback และอัพเดทสถานะอัตโนมัติ

### 2. ระบบบัตรเติมเงิน (Cash Card System)
- ซื้อบัตรเติมเงินออนไลน์
- รองรับบัตรหลายเครือข่าย
- รับข้อมูลบัตรทันทีหลังชำระเงินสำเร็จ
- ส่งคำขอไปยัง Wepay API อัตโนมัติ
- รับ Callback และอัพเดทสถานะอัตโนมัติ

---

## ⚙️ การตั้งค่าเริ่มต้น

### 1. ตั้งค่า Environment Variables

สร้างไฟล์ `.env` หรืออัพเดทไฟล์ที่มีอยู่:

```env
# Wepay API Configuration
WEPAY_USERNAME=your_wepay_username
WEPAY_PASSWORD=your_wepay_password
WEPAY_CALLBACK_URL=https://yourdomain.com/api/wepay/callback

# Application URL
NEXT_PUBLIC_BASE_URL=https://yourdomain.com
```

### 2. อัพเดท Database Schema

ตรวจสอบว่า Prisma schema มีตารางที่จำเป็นทั้งหมด:
- `Game`
- `Package`
- `MixPackage`
- `Server`
- `Card`
- `CardOption`
- `PurchaseGame`
- `PurchaseCard`

รัน migration:
```bash
npx prisma migrate dev
```

### 3. Seed ข้อมูลเริ่มต้น (ถ้าจำเป็น)

สร้างข้อมูลเกม, Package, และ Card ในฐานข้อมูล

---

## 🏗️ โครงสร้างระบบ

### ไฟล์สำคัญ

```
lib/
├── wepay.ts                    # Wepay API utility และ types

app/
├── api/
│   ├── games/
│   │   ├── route.ts            # GET /api/games - ดึงรายการเกม
│   │   ├── [gameId]/route.ts   # GET /api/games/:id - ดึงข้อมูลเกม
│   │   └── topup/route.ts      # POST /api/games/topup - เติมเกม
│   ├── cards/
│   │   ├── route.ts            # GET /api/cards - ดึงรายการบัตร
│   │   ├── [cardId]/route.ts   # GET /api/cards/:id - ดึงข้อมูลบัตร
│   │   └── purchase/route.ts   # POST /api/cards/purchase - ซื้อบัตร
│   ├── wepay/
│   │   └── callback/route.ts   # POST /api/wepay/callback - รับ callback
│   └── history/
│       ├── games/route.ts      # GET /api/history/games - ประวัติเติมเกม
│       └── cards/route.ts      # GET /api/history/cards - ประวัติซื้อบัตร
├── games/
│   ├── page.tsx                # หน้า List เกม
│   ├── games-client.tsx        # Client component
│   └── [gameId]/
│       ├── page.tsx            # หน้าเติมเกม
│       └── game-topup-client.tsx
├── cards/
│   ├── page.tsx                # หน้า List บัตร
│   ├── cards-client.tsx        # Client component
│   └── [cardId]/
│       ├── page.tsx            # หน้าซื้อบัตร
│       └── card-purchase-client.tsx
└── history/
    ├── games/
    │   ├── page.tsx            # หน้าประวัติเติมเกม
    │   └── game-history-client.tsx
    └── cards/
        ├── page.tsx            # หน้าประวัติซื้อบัตร
        └── card-history-client.tsx
```

---

## 🔌 API Endpoints

### Game Endpoints

#### 1. GET /api/games
ดึงรายการเกมทั้งหมดที่เปิดใช้งาน

**Response:**
```json
{
  "games": [
    {
      "id": "game-id",
      "name": "ชื่อเกม",
      "icon": "url-to-icon",
      "description": "คำอธิบาย",
      "isPlayerId": true,
      "playerFieldName": "UID",
      "isServer": true
    }
  ]
}
```

#### 2. GET /api/games/:gameId
ดึงข้อมูลเกมพร้อม packages และ servers

**Response:**
```json
{
  "game": {
    "id": "game-id",
    "name": "ชื่อเกม",
    "packages": [...],
    "mixPackages": [...],
    "servers": [...]
  }
}
```

#### 3. POST /api/games/topup
เติมเกม

**Request Body:**
```json
{
  "gameId": "game-id",
  "playerId": "player-id",        // optional
  "serverId": "server-id",        // optional
  "packageId": "package-id",      // หรือ
  "mixPackageId": "mix-package-id" // เลือกอย่างใดอย่างหนึ่ง
}
```

**Response:**
```json
{
  "success": true,
  "message": "รับรายการเติมเกมสำเร็จ กรุณารอสักครู่",
  "purchase": {
    "id": "purchase-id",
    "packageName": "ชื่อแพ็คเกจ",
    "price": 100,
    "status": "PENDING"
  }
}
```

### Card Endpoints

#### 4. GET /api/cards
ดึงรายการบัตรเติมเงินทั้งหมด

#### 5. GET /api/cards/:cardId
ดึงข้อมูลบัตรพร้อม options

#### 6. POST /api/cards/purchase
ซื้อบัตรเติมเงิน

**Request Body:**
```json
{
  "cardId": "card-id",
  "cardOptionId": "option-id",
  "amount": 1
}
```

### History Endpoints

#### 7. GET /api/history/games
ดึงประวัติการเติมเกม (ต้อง login)

#### 8. GET /api/history/cards
ดึงประวัติการซื้อบัตร (ต้อง login)

### Callback Endpoint

#### 9. POST /api/wepay/callback
รับ callback จาก Wepay

**Expected POST data (form-urlencoded):**
```
dest_ref=purchase-id
transaction_id=12345
status=2              // 2 = success, 4 = failed
sms=message
operator_trxnsid=67890
```

**Response:**
```
SUCCEED|message
```
หรือ
```
ERROR|message
```

---

## 🔗 Wepay Integration

### การทำงานของ Wepay API

1. **ส่งคำขอ**: ระบบส่ง POST request ไปยัง Wepay
2. **รับ Transaction ID**: Wepay ส่ง transaction ID กลับมา
3. **รอ Callback**: Wepay ประมวลผลและส่ง callback กลับมา
4. **อัพเดทสถานะ**: ระบบอัพเดทสถานะอัตโนมัติ

### ตัวอย่างการใช้งาน Wepay API

```typescript
import { getWepayAPI } from '@/lib/wepay';

// เติมเงินมือถือ
const wepayAPI = getWepayAPI();
const result = await wepayAPI.topupMobile({
  amount: 100,
  phoneNumber: '0812345678',
  company: '12CALL',
  reference: 'purchase-id',
});

// ซื้อบัตรเงินสด
const result = await wepayAPI.buyCashCard({
  amount: 100,
  company: 'TMN',
  reference: 'purchase-id',
});
```

### การจัดการ Callback

Callback จาก Wepay จะส่งมาที่ `/api/wepay/callback`:

1. **Status = 2 (สำเร็จ)**: อัพเดทสถานะเป็น SUCCESS
2. **Status = 4 (ล้มเหลว)**: อัพเดทสถานะเป็น FAILED และคืนเงิน

---

## ✨ ฟีเจอร์หลัก

### 1. ระบบเติมเกม

**หน้า List เกม (`/games`)**
- แสดง Grid ของไอคอนเกม
- รองรับ Mobile Responsive
- คลิกเข้าไปเติมเกมได้ทันที

**หน้าเติมเกม (`/games/:gameId`)**
- Layout 2 Column (Desktop: 1/4 และ 3/4)
- Card ซ้าย: ข้อมูลเกม
- Card ขวา:
  - Form กรอก Player ID (ถ้าจำเป็น)
  - Dropdown เลือก Server (ถ้าจำเป็น)
  - Tab เลือก Package หรือ Mix Package
  - Grid แสดง Package แบบ Radio Button
  - Card สรุปคำสั่งซื้อ
  - ปุ่มเติมเกม + Modal ยืนยัน (มี Animation)

### 2. ระบบบัตรเติมเงิน

**หน้า List บัตร (`/cards`)**
- แสดง Grid ของไอคอนบัตร
- รองรับ Mobile Responsive

**หน้าซื้อบัตร (`/cards/:cardId`)**
- Layout 2 Column (Desktop: 1/4 และ 3/4)
- Card ซ้าย: ข้อมูลบัตร
- Card ขวา:
  - Grid เลือก Card Option
  - Card สรุปคำสั่งซื้อ
  - ปุ่มซื้อบัตร + Modal ยืนยัน

### 3. ระบบประวัติ

**หน้าประวัติเติมเกม (`/history/games`)**
- Desktop: Table แสดงรายละเอียด
- Mobile: Card List
- แสดง Summary Cards (ทั้งหมด, สำเร็จ, ยอดใช้จ่าย)
- Status Badge (สำเร็จ, รอดำเนินการ, ล้มเหลว, คืนเงิน)

**หน้าประวัติบัตร (`/history/cards`)**
- Desktop: Table พร้อมปุ่มดูรายละเอียด
- Mobile: Card List
- Modal แสดงข้อมูลบัตรที่ได้รับ (สำหรับรายการที่สำเร็จ)
- ปุ่มคัดลอกข้อมูลบัตร

---

## 🔒 Security Features

### 1. Authentication
- ทุก API ที่เกี่ยวกับการซื้อต้อง Login
- ใช้ Better Auth สำหรับ Session Management

### 2. Validation
- ตรวจสอบข้อมูล Input ทุกครั้ง
- ตรวจสอบยอดเงินก่อนทำรายการ
- ตรวจสอบสถานะ isActive ของ Game/Package/Card

### 3. Transaction Safety
- หักเงินก่อนส่ง Wepay
- คืนเงินอัตโนมัติเมื่อล้มเหลว
- บันทึก Before/After Balance ทุกรายการ

### 4. Callback Security
- Validate ข้อมูล Callback
- ส่ง Response ที่ถูกต้องกลับไป Wepay
- Log ทุก Callback เพื่อ Debug

### 5. XSS Protection
- Sanitize ข้อมูลก่อนแสดงผล (ถ้าจำเป็น)
- ใช้ React ป้องกัน XSS โดยอัตโนมัติ

---

## 📱 Responsive Design

ทุกหน้ารองรับ Mobile และ Desktop:

**Mobile:**
- Grid 2 คอลัมน์
- Card Layout สำหรับ List
- Stack Layout สำหรับ Form

**Desktop:**
- Grid 4-5 คอลัมน์
- Table Layout สำหรับประวัติ
- 2 Column Layout (1/4 + 3/4)

---

## 🎨 UI/UX Features

1. **Modern Design**
   - Glassmorphism Effect
   - Gradient Colors
   - Smooth Animations
   - Hover Effects

2. **User Friendly**
   - Clear Status Badges
   - Loading States
   - Error Messages
   - Success Feedback

3. **Accessibility**
   - Semantic HTML
   - ARIA Labels (ถ้าจำเป็น)
   - Keyboard Navigation

---

## 🚀 การใช้งาน

### 1. เติมเกม
1. เข้าหน้า `/games`
2. เลือกเกมที่ต้องการ
3. กรอก Player ID (ถ้าจำเป็น)
4. เลือก Server (ถ้าจำเป็น)
5. เลือก Package
6. ยืนยันการเติม
7. รอผลจาก Wepay (1-5 นาที)

### 2. ซื้อบัตรเติมเงิน
1. เข้าหน้า `/cards`
2. เลือกบัตรที่ต้องการ
3. เลือกมูลค่า
4. ยืนยันการซื้อ
5. รับข้อมูลบัตรทันที (หลังสำเร็จ)

### 3. ดูประวัติ
- เติมเกม: `/history/games`
- ซื้อบัตร: `/history/cards`

---

## ⚠️ หมายเหตุสำคัญ

1. **ต้องตั้งค่า Wepay Credentials** ใน `.env`
2. **Callback URL** ต้องเป็น HTTPS และเข้าถึงได้จาก Wepay
3. **ตรวจสอบ Balance** ก่อนทำรายการทุกครั้ง
4. **Mix Package** จะส่ง Request หลายครั้งไป Wepay (loop ตาม items)
5. **Callback** อาจมาช้า ให้รอ 1-5 นาที

---

## 📞 Support

หากมีปัญหาการใช้งาน:
1. ตรวจสอบ Console Logs
2. ตรวจสอบ Network Tab
3. ตรวจสอบ Database Records
4. ตรวจสอบ Wepay Callback Logs

---

## 🎯 สรุป

ระบบนี้ครอบคลุม:
- ✅ ระบบเติมเกมแบบครบวงจร
- ✅ ระบบขายบัตรเติมเงิน
- ✅ เชื่อมต่อ Wepay API
- ✅ รับ Callback อัตโนมัติ
- ✅ ระบบประวัติการทำรายการ
- ✅ UI/UX ที่สวยงามและใช้งานง่าย
- ✅ Responsive Design
- ✅ Security Features ครบถ้วน

---

สร้างโดย: AI Assistant
วันที่: 2025
