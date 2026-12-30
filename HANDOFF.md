# HANDOFF — Unit 20.3–20.4

## 1. สถานะ

`R3 IMPLEMENTED — PENDING OWNER REVIEW` (2026-12-30) build และ test ผ่าน อยู่บน GitHub แล้ว รอเจ้าของโครงการตรวจรับ รายละเอียดอยู่ใน [PROJECT_STATE.md](PROJECT_STATE.md)

## 2. เปิดดูเว็บ

```bash
npm ci
npm run build
npm run serve
```

เปิด <http://localhost:8080>

## 3. จุดที่ขอให้ตรวจ

| # | ตรวจอะไร | ดูที่ |
| :-: | :-- | :-- |
| 1 | เนื้อหา PART A–E ถูกต้องและครบตามที่สอนจริง | บทเรียน |
| 2 | จุดที่เว็บต่างจากหนังสือหรือคู่มือ 22 จุด โดยเฉพาะ M-09 (24.69 MeV), M-12 (4.34 × 10⁹ kg/s), M-13 (≈4200 ปี), M-15 (1 mSv) และ M-18 (250 mSv) | [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md) ข้อ 8 |
| 3 | ค่าของแบบจำลอง SIM01 เหมาะกับการสอนหรือไม่ | SIM01 |
| 4 | โจทย์ 20 ข้อ ระดับความยากและคำเฉลย | ฝึกทำโจทย์ |
| 5 | ทดลองสอบ 1 รอบบนอุปกรณ์ที่นักเรียนใช้จริง | สอบเก็บคะแนน |
| 6 | ใช้ iPhone จริงพิมพ์คำตอบแบบ 5.12e23 หรือ 5.12×10^23 (ทดสอบแล้วเฉพาะเครื่องจำลอง) | ฝึกทำโจทย์ ข้อ N4 |
| 7 | หมายเลขสายด่วน 1296 และแผน ITER ยังเป็นปัจจุบัน | PART C และ E |

## 4. ขั้นตอนเมื่อแก้ไขหรือเผยแพร่

1. รัน `npm run build` ก่อน commit เพราะ `dist/bundle.js` และ `assets/styles/style.css` เป็นไฟล์ build ที่เว็บโหลดโดยตรง
2. รัน `npm test` และ `npm run test:e2e` ให้ผ่าน แล้วตรวจว่าไม่มีไฟล์ `PhysicsBook*` ติดไปกับ commit
3. push ไปที่ `main` เมื่อเจ้าของโครงการอนุมัติ
4. ถ้ายังไม่ได้เปิด GitHub Pages ให้ตั้งค่าที่ Settings → Pages → Deploy from a branch → `main` / root แล้วตรวจเว็บจริงอีกครั้ง

## 5. กติกาสำหรับผู้พัฒนาคนถัดไป

- key ของ Local Storage ต้องขึ้นต้นด้วย `u20_3_`
- ไม่แก้ `vendor/katex/` และ `.agents/skills/`
- ไม่ใช้ `<form>`, `<select>` หรือ `<textarea>` (integration test ตรวจ)
- `src/physics/` และ `src/application/` ต้องไม่เรียก DOM หรือ storage
- เพิ่มหรือแก้เนื้อหาต้องเพิ่มแถวใน [CONTENT_TRACEABILITY.md](CONTENT_TRACEABILITY.md)
- แก้ค่าใน `src/physics/` แล้วต้องตรวจข้อความคงที่ใน `index.html` ให้ตรงกัน
- ห้ามนำไฟล์หนังสือเรียนหรือคู่มือครูเข้า repo
