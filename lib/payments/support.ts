export function getPaymentsSupportEmail() {
  const email = process.env.PAYMENTS_SUPPORT_EMAIL?.trim() || process.env.SUPPORT_EMAIL?.trim();
  return email && email.includes("@") ? email : null;
}

export function getPaymentsSupportMailto(subject = "Photobid payment support") {
  const email = getPaymentsSupportEmail();
  if (!email) return null;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}`;
}
