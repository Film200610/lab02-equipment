// กฎของระบบยืม-คืน (CP2–CP4)
// ไฟล์นี้ไม่ใช้ document หรือ DOM จึงเทสได้ด้วย npm test
//
// ทุกฟังก์ชัน:
// - รับ readonly Equipment[] และห้ามแก้ array หรือ object ที่รับเข้ามา
// - คืน array ชุดใหม่ (ใช้ filter, map, spread)
// - ทำผิดกฎให้ throw new Error("เหตุผลที่อ่านรู้เรื่อง")
//
// วิธีทำ: ลบบรรทัด return todo(...) ของฟังก์ชันนั้นทิ้ง แล้วเขียนโค้ดเอง
import type { Equipment } from "../types";

/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */
export const MAX_BORROW = 3;

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// ---------- CP2 ----------

/** คืนเฉพาะอุปกรณ์ที่ status เป็น "available" */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

/**
 * ยืมได้เมื่อครบทั้งสามข้อ:
 * 1. มีอุปกรณ์ id นี้อยู่ (ใช้ find แล้วเช็ค undefined)
 * 2. อุปกรณ์ชิ้นนั้นว่าง
 * 3. userId ถือไว้ไม่ถึง MAX_BORROW ชิ้น (ใช้ countHeld)
 * ไม่ผ่านข้อไหนให้ return false (ไม่ต้อง throw)
 */
export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
  const item = items.find((entry) => entry.id === id);
  if (item === undefined) return false;
  if (item.status !== "available") return false;
  return countHeld(items, userId) < MAX_BORROW;
}

// ---------- CP3 ----------

/**
 * คืน array ใหม่ที่ชิ้น id นี้เป็น "borrowed" และ borrowedBy = userId
 * ถ้า canBorrow เป็น false ให้ throw
 */
export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {
  if (!canBorrow(items, id, userId)) {
    throw new Error(`ไม่สามารถยืมอุปกรณ์ id ${id} ได้ (ไม่มีอุปกรณ์ ถูกยืมอยู่ หรือยืมครบ ${MAX_BORROW} ชิ้นแล้ว)`);
  }
  return items.map((item) =>
    item.id === id ? { ...item, status: "borrowed", borrowedBy: userId } : item,
  );
}

/**
 * คืน array ใหม่ที่ชิ้น id นี้กลับเป็น "available" และไม่มี borrowedBy
 * ถ้าไม่มี id นี้ หรือชิ้นนั้นไม่ได้ถูกยืมอยู่ ให้ throw
 */
export function returnItem(items: readonly Equipment[], id: number): Equipment[] {
  const target = items.find((item) => item.id === id);
  if (target === undefined) {
    throw new Error(`ไม่พบอุปกรณ์ id ${id}`);
  }
  if (target.status !== "borrowed") {
    throw new Error(`อุปกรณ์ "${target.name}" ไม่ได้ถูกยืมอยู่`);
  }
  return items.map((item) => {
    if (item.id !== id) return item;
    const { borrowedBy: _, ...rest } = item;
    return { ...rest, status: "available" };
  });
}

// ---------- CP4 ----------

/**
 * คืน array ใหม่ที่มีอุปกรณ์ชิ้นใหม่ต่อท้าย status เป็น "available"
 * - ตัดช่องว่างหน้าหลังชื่อ (trim) ถ้าเหลือชื่อว่างให้ throw
 * - id = id ที่มากที่สุดในรายการ + 1 (รายการว่างได้ id 1)
 *   ระวัง: items.length + 1 ได้ id ซ้ำ หลังลบรายการกลางออก
 */
export function addItem(items: readonly Equipment[], name: string): Equipment[] {
  const trimmed = name.trim();
  if (trimmed === "") {
    throw new Error("กรุณาระบุชื่ออุปกรณ์");
  }
  const nextId = items.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
  return [...items, { id: nextId, name: trimmed, status: "available" }];
}

/** คืน array ใหม่ที่ไม่มีอุปกรณ์ id นี้ */
export function removeItem(items: readonly Equipment[], id: number): Equipment[] {
  return items.filter((item) => item.id !== id);
}
