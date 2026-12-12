// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import { addItem, borrowItem, listAvailable, removeItem, returnItem } from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
// querySelector อาจได้ null และได้ type กว้าง ๆ เป็น Element
// จึงเช็คด้วย instanceof ก่อนใช้ (ห้ามใช้ ! หรือ as)
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
if (!(list instanceof HTMLUListElement)) throw new Error("ไม่พบ <ul id=\"equipment-list\">");
if (!(summary instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"summary\">");
if (!(message instanceof HTMLParagraphElement)) throw new Error("ไม่พบ <p id=\"message\">");
const addForm = document.querySelector("#add-form");
const newNameInput = document.querySelector("#new-name");
if (!(addForm instanceof HTMLFormElement)) throw new Error("ไม่พบ <form id=\"add-form\">");
if (!(newNameInput instanceof HTMLInputElement)) throw new Error("ไม่พบ <input id=\"new-name\">");

// ---------- state ----------
// ข้อมูลอยู่ที่ตัวแปรนี้ที่เดียว หน้าจอวาดจากตัวแปรนี้
let items: Equipment[] = loadItems();

// ฟังก์ชันที่ใช้ element ข้างบน เขียนเป็น arrow function (const ... = () => {})
// ถ้าเขียน function render() {...} TS จะฟ้อง 'list' is possibly 'null' ทั้งที่เช็คแล้ว
// เพราะ function ถูกยกขึ้นไปไว้บนสุดของไฟล์ ก่อนบรรทัดที่เช็ค

// ---------- แสดงข้อความ ----------
// ส่งข้อความว่าง "" เพื่อซ่อน
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const createActionButton = (
  label: string,
  action: "borrow" | "return" | "remove",
  id: number,
): HTMLButtonElement => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.dataset.id = String(id);
  return button;
};

const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(current).length;
  summary.textContent = `มีอุปกรณ์ ${current.length} รายการ · ว่าง ${availableCount}`;

  list.replaceChildren();
  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    label.textContent =
      item.status === "available"
        ? `${item.name} · ว่าง`
        : `${item.name} · ${item.borrowedBy ?? "ถูกยืม"}ยืม`;

    const toggleButton =
      item.status === "available"
        ? createActionButton("ยืม", "borrow", item.id)
        : createActionButton("คืน", "return", item.id);
    const removeButton = createActionButton("ลบ", "remove", item.id);

    li.append(label, toggleButton, removeButton);
    list.append(li);
  }
};

// ---------- CP6 event ----------
const applyUpdate = (update: (current: readonly Equipment[]) => Equipment[]): boolean => {
  try {
    items = update(items);
    saveItems(items);
    render(items);
    showMessage("");
    return true;
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
    return false;
  }
};

const actions: Record<string, (current: readonly Equipment[], id: number) => Equipment[]> = {
  borrow: (current, id) => borrowItem(current, id, USER_ID),
  return: (current, id) => returnItem(current, id),
  remove: (current, id) => removeItem(current, id),
};

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (applyUpdate((current) => addItem(current, newNameInput.value))) {
    newNameInput.value = "";
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const action = button.dataset.action;
  const handler = action === undefined ? undefined : actions[action];
  if (handler === undefined) return;

  const id = Number(button.dataset.id);
  applyUpdate((current) => handler(current, id));
});

render(items);
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");
