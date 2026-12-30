/**
 * @file reaction-data.js
 * @description Atomic masses and the nuclear reactions of sections 20.3–20.4. Frozen data only.
 *
 * Masses are atomic masses in u, rounded to six decimals from the NIST table "Atomic Weights and
 * Isotopic Compositions" (decision R1-D05). Where the textbook prints a rounded value that differs
 * in the last digits (Ba-141, N-15, Ne-20, Pu-239), the NIST value is used (decision R1-D04).
 * The neutron and electron masses are in src/shared/constants.js.
 */

import { ELECTRON_MASS_U, NEUTRON_MASS_U } from '../shared/constants.js';

const nuclide = (id, A, Z, mass) => Object.freeze({ id, A, Z, mass });

/** Every particle and atom that takes part in a reaction of this unit. */
export const PARTICLES = Object.freeze(Object.fromEntries([
  nuclide('n', 1, 0, NEUTRON_MASS_U),
  nuclide('e+', 0, 1, ELECTRON_MASS_U),
  nuclide('nu', 0, 0, 0),
  nuclide('H-1', 1, 1, 1.007825),
  nuclide('H-2', 2, 1, 2.014102),
  nuclide('H-3', 3, 1, 3.016049),
  nuclide('He-3', 3, 2, 3.016029),
  nuclide('He-4', 4, 2, 4.002603),
  nuclide('Be-9', 9, 4, 9.012183),
  nuclide('Be-10', 10, 4, 10.013535),
  nuclide('N-14', 14, 7, 14.003074),
  nuclide('N-15', 15, 7, 15.000109),
  nuclide('O-17', 17, 8, 16.999132),
  nuclide('Ne-20', 20, 10, 19.99244),
  nuclide('Ca-40', 40, 20, 39.962591),
  nuclide('Kr-92', 92, 36, 91.926173),
  nuclide('Ba-141', 141, 56, 140.914403),
  nuclide('U-235', 235, 92, 235.04393),
  nuclide('Pu-239', 239, 94, 239.052164)
].map((item) => [item.id, item])));

/**
 * A reaction: what goes in and what comes out as [particle id, count]. `electronsU` is the number
 * of electron masses that must be subtracted when atomic masses are used and a positron is emitted
 * (exercise 20.3 item 4 and problem 33, step 1): each positron costs two electron masses, one of
 * which is already in the list of products.
 */
const reaction = (id, type, nameTh, sourceTh, reactants, products, extraElectrons = 0) =>
  Object.freeze({ id, type, nameTh, sourceTh, reactants: Object.freeze(reactants), products: Object.freeze(products), extraElectrons });

export const REACTIONS = Object.freeze([
  reaction('u235-ba-kr', 'fission', 'ฟิชชันของยูเรเนียม-235', 'ตัวอย่าง 20.10 หน้า 166',
    [['n', 1], ['U-235', 1]], [['Ba-141', 1], ['Kr-92', 1], ['n', 3]]),
  reaction('d-t', 'fusion', 'ฟิวชันดิวเทอเรียม–ทริเทียม', 'ตัวอย่าง 20.11 หน้า 173',
    [['H-2', 1], ['H-3', 1]], [['He-4', 1], ['n', 1]]),
  reaction('d-d-he3', 'fusion', 'ฟิวชันดิวเทอเรียมได้ฮีเลียม-3', 'การทดลองของโอลิแฟน หน้า 171',
    [['H-2', 2]], [['He-3', 1], ['n', 1]]),
  reaction('d-d-t', 'fusion', 'ฟิวชันดิวเทอเรียมได้ทริเทียม', 'การทดลองของโอลิแฟน หน้า 171',
    [['H-2', 2]], [['H-3', 1], ['H-1', 1]]),
  reaction('ne-ne', 'fusion', 'ฟิวชันนีออน-20', 'แบบฝึกหัด 20.3 ข้อ 3',
    [['Ne-20', 2]], [['Ca-40', 1]]),
  reaction('h-he', 'fusion', 'ไฮโดรเจน 4 นิวเคลียสรวมเป็นฮีเลียม (ดวงอาทิตย์)', 'แบบฝึกหัด 20.3 ข้อ 4',
    [['H-1', 4]], [['He-4', 1], ['e+', 2], ['nu', 2]], 2),
  reaction('alpha-n14', 'transmutation', 'อนุภาคแอลฟาชนไนโตรเจน-14', 'การทดลองของรัทเทอร์ฟอร์ดและแบล็กเกต หน้า 161',
    [['N-14', 1], ['He-4', 1]], [['O-17', 1], ['H-1', 1]])
]);

/** Other reactions that appear only in questions of this unit (not in the SIM02 list). */
export const EXTRA_REACTIONS = Object.freeze([
  reaction('n14-d', 'transmutation', 'ดิวเทอรอนชนไนโตรเจน-14', 'แบบฝึกหัด 20.3 ข้อ 1',
    [['N-14', 1], ['H-2', 1]], [['N-15', 1], ['H-1', 1]]),
  reaction('be9-d', 'transmutation', 'ดิวเทอรอนชนเบริลเลียม-9', 'ปัญหาท้ายบทที่ 20 ข้อ 31',
    [['Be-9', 1], ['H-2', 1]], [['Be-10', 1], ['H-1', 1]]),
  reaction('pp-1', 'fusion', 'โปรตอน–โปรตอน ขั้นที่ 1', 'ปัญหาท้ายบทที่ 20 ข้อ 33',
    [['H-1', 2]], [['H-2', 1], ['e+', 1], ['nu', 1]], 1),
  reaction('pp-2', 'fusion', 'โปรตอน–โปรตอน ขั้นที่ 2', 'ปัญหาท้ายบทที่ 20 ข้อ 33',
    [['H-2', 1], ['H-1', 1]], [['He-3', 1]]),
  reaction('pp-3', 'fusion', 'โปรตอน–โปรตอน ขั้นที่ 3', 'ปัญหาท้ายบทที่ 20 ข้อ 33',
    [['He-3', 2]], [['He-4', 1], ['H-1', 2]])
]);
