/**
 * @file dose-data.js
 * @description Effective doses in millisievert (mSv) shown by INFO01 and PART E. Frozen data, each
 * with its source. "ตาราง 20.6" = textbook p.182; "คู่มือ" = teacher manual, section 20.4.
 *
 * Where the sources disagree the value that matches the current recommendation is used and the
 * other is noted (decision R1-D04): the public limit is 1 mSv a year (ICRP, quoted by the manual,
 * p.200), not the 5 mSv of table 20.6; and 250 mSv causes no early symptoms, but it is not free of
 * long-term risk as the table says (the risk of fatal cancer rises by about 5% per sievert).
 */

const dose = (id, group, mSv, labelTh, noteTh, sourceTh, shortTh = labelTh) => Object.freeze({ id, group, mSv, labelTh, noteTh, sourceTh, shortTh });

export const DOSE_GROUPS = Object.freeze({
  activity: Object.freeze({ titleTh: 'กิจกรรมและสิ่งแวดล้อม', color: '#22d3ee' }),
  limit: Object.freeze({ titleTh: 'เกณฑ์ขีดจำกัด (ต่อปี)', color: '#fbbf24' }),
  effect: Object.freeze({ titleTh: 'ผลต่อร่างกาย (ได้รับในครั้งเดียว)', color: '#f87171' })
});

export const DOSES = Object.freeze([
  // The first label is the full one; `shortTh` fits beside a bar on a narrow canvas.
  dose('plant', 'activity', 0.05, 'อยู่ห่างโรงไฟฟ้านิวเคลียร์ราว 80 กม. 1 ปี', 'ค่าน้อยกว่าที่ได้รับจากสิ่งแวดล้อมตามธรรมชาติมาก', 'คู่มือ ตาราง 20.1', 'ใกล้โรงไฟฟ้านิวเคลียร์ 1 ปี'),
  dose('xray', 'activity', 0.1, 'เอกซเรย์ทรวงอก 1 ครั้ง', 'น้อยกว่าขีดจำกัดของประชาชนใน 1 ปี', 'คู่มือ ตาราง 20.1', 'เอกซเรย์ทรวงอก'),
  dose('flight', 'activity', 0.19, 'บินไป–กลับ โตเกียว–นิวยอร์ก 1 เที่ยว', 'บินสูงได้รับรังสีคอสมิกมากขึ้น', 'คู่มือ ตาราง 20.1', 'บินไป–กลับ'),
  dose('natural', 'activity', 2.2, 'รังสีในธรรมชาติ 1 ปี', 'ค่าเฉลี่ยที่หนังสือเรียนใช้ การประเมินของ UNSCEAR ที่เผยแพร่ปี 2569 ให้ค่าประมาณ 3.0 mSv', 'ตาราง 20.6', 'ธรรมชาติ 1 ปี'),
  dose('ct', 'activity', 6.9, 'ตรวจด้วย CT scan 1 ครั้ง', 'แพทย์ใช้เมื่อประโยชน์จากการวินิจฉัยคุ้มกับความเสี่ยง', 'คู่มือ ตาราง 20.1', 'CT scan'),
  dose('public', 'limit', 1, 'ขีดจำกัดของประชาชนทั่วไป ต่อปี', 'ตาราง 20.6 เขียน 5 mSv ส่วนคู่มือครูอ้าง ICRP ว่า 1 mSv ต่อปี', 'คู่มือ (ICRP)', 'ประชาชน/ปี'),
  dose('worker', 'limit', 20, 'ขีดจำกัดของผู้ปฏิบัติงานทางรังสี เฉลี่ยต่อปี', 'เฉลี่ยในช่วง 5 ปีติดต่อกัน โดยไม่เกิน 50 mSv ในปีใดปีหนึ่ง', 'คู่มือ (ICRP)', 'ผู้ปฏิบัติงานเฉลี่ย/ปี'),
  dose('worker-max', 'limit', 50, 'ขีดจำกัดของผู้ปฏิบัติงานในปีใดปีหนึ่ง', 'หนังสือเรียนตาราง 20.6 แสดงค่านี้', 'ตาราง 20.6', 'ผู้ปฏิบัติงานสูงสุด/ปี'),
  dose('d250', 'effect', 250, '250 mSv', 'ไม่ปรากฏอาการในระยะสั้น แต่ความเสี่ยงระยะยาว เช่น มะเร็ง เพิ่มขึ้นตามปริมาณรังสี (ตาราง 20.6 เขียนว่าไม่มีอาการทั้งระยะสั้นและระยะยาว)', 'ตาราง 20.6 และกระทรวงสิ่งแวดล้อมญี่ปุ่น', 'ไม่มีอาการระยะสั้น'),
  dose('d500', 'effect', 500, '500 mSv', 'เม็ดเลือดขาวลดลงเล็กน้อย', 'ตาราง 20.6', 'เม็ดเลือดขาวลด'),
  dose('d1000', 'effect', 1000, '1000 mSv', 'คลื่นเหียน อ่อนเพลีย เม็ดเลือดขาวลดลง', 'ตาราง 20.6', 'คลื่นเหียน'),
  dose('d3000', 'effect', 3000, '3000 mSv', 'อ่อนเพลีย อาเจียน ท้องเสีย ผมร่วง เบื่ออาหาร ตัวซีด คอแห้ง มีไข้ อาจเสียชีวิตภายใน 3–6 สัปดาห์', 'ตาราง 20.6', 'อาเจียน ผมร่วง'),
  dose('d6000', 'effect', 6000, '6000 mSv', 'อาเจียนและท้องร่วงภายใน 1–2 ชั่วโมง เม็ดเลือดลดลงอย่างรวดเร็ว มีโอกาสเสียชีวิตถึงร้อยละ 50 ภายใน 2–6 สัปดาห์', 'ตาราง 20.6', 'ตายได้ 50%'),
  dose('d10000', 'effect', 10000, '10000 mSv', 'อาการรุนแรงเช่นข้างต้น ผิวหนังพองบวม เสียชีวิตภายใน 2–3 สัปดาห์', 'ตาราง 20.6', 'เสียชีวิต')
]);

/** @throws {RangeError} */
export function getDose(id) {
  const found = DOSES.find((item) => item.id === id);
  if (!found) throw new RangeError(`Unknown dose: "${String(id)}"`);
  return found;
}
