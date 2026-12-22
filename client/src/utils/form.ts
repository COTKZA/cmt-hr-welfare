/** กฎและตัวแปลงค่าที่ฟอร์มใช้ร่วมกัน */
export const required = (label: string) => ({
  required: `กรุณากรอก${label}`,
  validate: (value: unknown) =>
    typeof value !== "string" || value.trim() !== "" || `กรุณากรอก${label}`,
});

export const emptyToNull = (value: string) => value.trim() || null;

export const codeRule = {
  required: "กรุณากรอกรหัส",
  pattern: {
    value: /^[A-Za-z0-9_-]+$/,
    message: "ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข - และ _",
  },
};

export const moneyRule = {
  required: "กรุณากรอกจำนวนเงิน",
  min: { value: 0, message: "ต้องไม่น้อยกว่า 0" },
};

export const passwordRule = {
  required: "กรุณากรอกรหัสผ่าน",
  minLength: { value: 8, message: "ต้องมีอย่างน้อย 8 ตัวอักษร" },
};
