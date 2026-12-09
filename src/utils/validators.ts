export function validatePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (!/^[78]\d{10}$/.test(digits)) {
    return null;
  }
  return `+7 ${digits.slice(1)}`;
}

export function validateAddress(raw: string) {
  const rawString = raw.trim();
  if (
    rawString.length >= 5 &&
    rawString.length < 200 &&
    /[а-яА-ЯёЁa-zA-Z]/.test(rawString)
  ) {
    return rawString
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
  return null;
}
