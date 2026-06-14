/** Convert 10-digit Indian mobile to E.164 (+91XXXXXXXXXX) */
export function toE164(mobile: string, countryCode = "+91"): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.startsWith("91") && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.length === 10) {
    return `${countryCode}${digits}`;
  }
  if (mobile.startsWith("+")) {
    return mobile.trim();
  }
  return `${countryCode}${digits}`;
}

/** Display +91 98765 43210 from E.164 or 10-digit */
export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "").slice(-10);
  if (digits.length !== 10) return phone;
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}
