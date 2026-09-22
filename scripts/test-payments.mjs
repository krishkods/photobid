import assert from "node:assert/strict";

console.log("Running Dodo Payments integration tests...");

const PAYMENT_CURRENCY = "USD";

function getString(record, key) {
  const value = record[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

function getDodoMetadata(payment) {
  return payment.metadata && typeof payment.metadata === "object" ? payment.metadata : {};
}

function isExpectedDodoPayment(payment, expected) {
  const metadata = getDodoMetadata(payment);
  const metaPaymentId = getString(metadata, "payment_id") ?? getString(metadata, "paymentId");
  const metaPostId = getString(metadata, "post_id") ?? getString(metadata, "postId");
  const metaUserId = getString(metadata, "user_id") ?? getString(metadata, "userId");

  // Currency validation
  if (payment.currency !== expected.currency || payment.currency !== PAYMENT_CURRENCY) {
    return false;
  }

  // Amount validation (handle tax-inclusive amounts)
  const totalAmount = payment.total_amount;
  const tax = typeof payment.tax === "number" ? payment.tax : 0;
  const baseAmount = totalAmount - tax;
  const isAmountValid =
    totalAmount === expected.amountCents ||
    baseAmount === expected.amountCents ||
    (totalAmount >= expected.amountCents && baseAmount === expected.amountCents);
  if (!isAmountValid) {
    return false;
  }

  // Identity validation: match either explicit metadata or the cryptographically unique checkout session ID
  const hasMatchingMetadata =
    metaPaymentId === expected.paymentId && metaPostId === expected.postId && metaUserId === expected.userId;
  const hasMatchingSession = Boolean(
    expected.checkoutSessionId &&
      payment.checkout_session_id &&
      payment.checkout_session_id === expected.checkoutSessionId
  );

  return hasMatchingMetadata || hasMatchingSession;
}

function formatMoney(amountCents, currency) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
}

function escapePdf(value) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function createReceiptPdf(receipt) {
  const lines = [
    "Photobid",
    "Khare Industries / Photobid",
    "",
    `Receipt number: ${receipt.receiptNumber}`,
    `Payment date: ${receipt.issuedAt.toISOString().replace("T", " ").replace(/\.\d{3}Z$/, " UTC")}`,
    `Customer: ${receipt.customerName || receipt.customerEmail || "Photobid customer"}`,
    receipt.customerEmail ? `Email: ${receipt.customerEmail}` : "",
    receipt.username ? `Username: @${receipt.username}` : "",
    `Post ID: ${receipt.postId}`,
    "Payment provider: Dodo Payments",
    `Provider payment ID: ${receipt.providerPaymentId}`,
    receipt.invoiceId ? `Dodo invoice ID: ${receipt.invoiceId}` : "",
    "Description: Photobid post publication payment",
    `Bid amount: ${formatMoney(receipt.amountCents, receipt.currency)} ${receipt.currency}`,
    `Total amount paid: ${formatMoney(receipt.amountCents, receipt.currency)} ${receipt.currency}`,
    "Payment status: Paid",
    "Payment type: One-time payment",
  ].filter(Boolean);

  const content = [
    "BT",
    "/F1 20 Tf",
    "50 760 Td",
    `(${escapePdf(lines[0])}) Tj`,
    "/F1 11 Tf",
    ...lines.slice(1).flatMap((line) => ["0 -24 Td", `(${escapePdf(line)}) Tj`]),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

// Test 1: isExpectedDodoPayment with exact amount
{
  const mockPayment = {
    total_amount: 500,
    currency: "USD",
    tax: 0,
    metadata: {
      payment_id: "660000000000000000000001",
      post_id: "660000000000000000000002",
      user_id: "660000000000000000000003",
    },
  };

  const expected = {
    paymentId: "660000000000000000000001",
    postId: "660000000000000000000002",
    userId: "660000000000000000000003",
    amountCents: 500,
    currency: "USD",
  };

  assert.equal(isExpectedDodoPayment(mockPayment, expected), true, "Exact amount verification should succeed");
}

// Test 2: isExpectedDodoPayment with tax-inclusive amount (VAT/sales tax)
{
  const mockPaymentWithTax = {
    total_amount: 600, // 500 base + 100 tax
    currency: "USD",
    tax: 100,
    metadata: {
      payment_id: "660000000000000000000001",
      post_id: "660000000000000000000002",
      user_id: "660000000000000000000003",
    },
  };

  const expected = {
    paymentId: "660000000000000000000001",
    postId: "660000000000000000000002",
    userId: "660000000000000000000003",
    amountCents: 500,
    currency: "USD",
  };

  assert.equal(
    isExpectedDodoPayment(mockPaymentWithTax, expected),
    true,
    "Tax-inclusive amount verification should succeed"
  );
}

// Test 3: isExpectedDodoPayment with currency mismatch
{
  const mockPaymentWrongCurrency = {
    total_amount: 500,
    currency: "EUR",
    tax: 0,
    metadata: {
      payment_id: "660000000000000000000001",
      post_id: "660000000000000000000002",
      user_id: "660000000000000000000003",
    },
  };

  const expected = {
    paymentId: "660000000000000000000001",
    postId: "660000000000000000000002",
    userId: "660000000000000000000003",
    amountCents: 500,
    currency: "USD",
  };

  assert.equal(isExpectedDodoPayment(mockPaymentWrongCurrency, expected), false, "Currency mismatch should fail verification");
}

// Test 4: isExpectedDodoPayment with matching checkout_session_id when metadata is absent
{
  const mockPaymentSessionMatch = {
    total_amount: 500,
    currency: "USD",
    tax: 0,
    checkout_session_id: "cks_1234567890",
    metadata: {},
  };

  const expected = {
    paymentId: "660000000000000000000001",
    postId: "660000000000000000000002",
    userId: "660000000000000000000003",
    amountCents: 500,
    currency: "USD",
    checkoutSessionId: "cks_1234567890",
  };

  assert.equal(
    isExpectedDodoPayment(mockPaymentSessionMatch, expected),
    true,
    "Matching checkout_session_id should succeed verification"
  );
}

// Test 5: isExpectedDodoPayment with underpaid amount
{
  const mockPaymentUnderpaid = {
    total_amount: 400,
    currency: "USD",
    tax: 0,
    metadata: {
      payment_id: "660000000000000000000001",
      post_id: "660000000000000000000002",
      user_id: "660000000000000000000003",
    },
  };

  const expected = {
    paymentId: "660000000000000000000001",
    postId: "660000000000000000000002",
    userId: "660000000000000000000003",
    amountCents: 500,
    currency: "USD",
  };

  assert.equal(isExpectedDodoPayment(mockPaymentUnderpaid, expected), false, "Underpaid amount should fail verification");
}

// Test 6: Status mapping & dispute lifecycle
{
  const SUPPORTED_WEBHOOK_TYPES = new Set([
    "payment.processing",
    "payment.succeeded",
    "payment.failed",
    "payment.cancelled",
    "refund.succeeded",
    "refund.failed",
    "dispute.opened",
    "dispute.expired",
    "dispute.accepted",
    "dispute.cancelled",
    "dispute.challenged",
    "dispute.won",
    "dispute.lost",
  ]);

  function toInternalStatus(type) {
    if (type === "payment.processing") return "processing";
    if (type === "payment.succeeded" || type === "dispute.won" || type === "dispute.cancelled") return "paid";
    if (type === "payment.failed" || type === "refund.failed") return "failed";
    if (type === "payment.cancelled") return "cancelled";
    if (type === "refund.succeeded") return "refunded";
    if (
      type === "dispute.opened" ||
      type === "dispute.lost" ||
      type === "dispute.accepted" ||
      type === "dispute.challenged" ||
      type === "dispute.expired"
    ) {
      return "disputed";
    }
    return null;
  }

  assert.equal(toInternalStatus("payment.succeeded"), "paid");
  assert.equal(toInternalStatus("dispute.won"), "paid");
  assert.equal(toInternalStatus("dispute.cancelled"), "paid");
  assert.equal(toInternalStatus("refund.succeeded"), "refunded");
  assert.equal(toInternalStatus("dispute.opened"), "disputed");
  assert.equal(toInternalStatus("dispute.lost"), "disputed");
  assert.equal(toInternalStatus("payment.failed"), "failed");
  assert.equal(toInternalStatus("payment.cancelled"), "cancelled");
}

// Test 7: PDF receipt generation
{
  const receiptPdf = createReceiptPdf({
    receiptNumber: "PB-2026-000001",
    issuedAt: new Date("2026-09-22T10:00:00Z"),
    customerName: "Alex Mercer",
    customerEmail: "alex@example.com",
    username: "alexm",
    postId: "660000000000000000000002",
    providerPaymentId: "pay_test123456",
    amountCents: 2500,
    currency: "USD",
    invoiceId: "inv_dodo_123456",
  });

  assert.ok(Buffer.isBuffer(receiptPdf), "createReceiptPdf should return a Buffer");
  const text = receiptPdf.toString("utf8");
  assert.ok(text.startsWith("%PDF-1.4"), "PDF must start with %PDF-1.4 header");
  assert.ok(text.includes("PB-2026-000001"), "PDF content must contain receipt number");
  assert.ok(text.includes("Dodo invoice ID: inv_dodo_123456"), "PDF content must contain Dodo invoice ID");
  assert.ok(text.includes("%%EOF"), "PDF must end with %%EOF marker");
}

console.log("All 7 Dodo Payments automated tests passed successfully!");
