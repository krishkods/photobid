// import Receipt from "@/models/Receipt";
// import ReceiptCounter from "@/models/ReceiptCounter";

// type ReceiptDetails = {
//   receiptNumber: string;
//   issuedAt: Date;
//   customerName: string;
//   customerEmail: string;
//   username: string;
//   postId: string;
//   providerPaymentId: string;
//   amountCents: number;
//   currency: string;
//   invoiceId?: string | null;
//   invoiceUrl?: string | null;
// };

// function formatMoney(amountCents: number, currency: string) {
//   return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);
// }

// function escapePdf(value: string) {
//   return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
// }

// export async function createReceiptIfMissing(input: {
//   paymentId: string;
//   userId: string;
//   postId: string;
//   providerPaymentId: string;
//   amountCents: number;
//   currency: string;
//   invoiceUrl?: string | null;
//   invoiceId?: string | null;
// }) {
//   const existing = await Receipt.findOne({ paymentId: input.paymentId }).lean();
//   if (existing) return existing;

//   const year = new Date().getUTCFullYear();
//   const counter = await ReceiptCounter.findOneAndUpdate(
//     { year },
//     { $inc: { sequence: 1 } },
//     { upsert: true, new: true, setDefaultsOnInsert: true },
//   ).lean();
//   const receiptNumber = `PB-${year}-${String(counter.sequence).padStart(6, "0")}`;

//   try {
//     return await Receipt.create({
//       ...input,
//       provider: "dodo",
//       receiptNumber,
//       issuedAt: new Date(),
//       receiptGenerated: true,
//       receiptGeneratedAt: new Date(),
//       invoiceUrl: input.invoiceUrl ?? null,
//       invoiceId: input.invoiceId ?? null,
//     });
//   } catch (error) {
//     if (error && typeof error === "object" && "code" in error && error.code === 11000) {
//       const receipt = await Receipt.findOne({ paymentId: input.paymentId }).lean();
//       if (receipt) return receipt;
//     }
//     throw error;
//   }
// }

// export function createReceiptPdf(receipt: ReceiptDetails) {
//   const lines = [
//     "Photobid.space",
//     "Photobid",
//     "",
//     `Receipt number: ${receipt.receiptNumber}`,
//     `Payment date: ${receipt.issuedAt.toISOString().replace("T", " ").replace(/\.\d{3}Z$/, " UTC")}`,
//     `Customer: ${receipt.customerName || receipt.customerEmail || "Photobid customer"}`,
//     receipt.customerEmail ? `Email: ${receipt.customerEmail}` : "",
//     receipt.username ? `Username: @${receipt.username}` : "",
//     `Post ID: ${receipt.postId}`,
//     "Payment provider: Dodo Payments",
//     `Provider payment ID: ${receipt.providerPaymentId}`,
//     receipt.invoiceId ? `Dodo invoice ID: ${receipt.invoiceId}` : "",
//     "Description: Photobid post publication payment",
//     `Bid amount: ${formatMoney(receipt.amountCents, receipt.currency)} ${receipt.currency}`,
//     `Total amount paid: ${formatMoney(receipt.amountCents, receipt.currency)} ${receipt.currency}`,
//     "Payment status: Paid",
//     "Payment type: One-time payment",
//   ].filter(Boolean);

//   const content = [
//     "BT",
//     "/F1 20 Tf",
//     "50 760 Td",
//     `(${escapePdf(lines[0])}) Tj`,
//     "/F1 11 Tf",
//     ...lines.slice(1).flatMap((line) => ["0 -24 Td", `(${escapePdf(line)}) Tj`]),
//     "ET",
//   ].join("\n");

//   const objects = [
//     "<< /Type /Catalog /Pages 2 0 R >>",
//     "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
//     "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
//     `<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}\nendstream`,
//     "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
//   ];

//   let pdf = "%PDF-1.4\n";
//   const offsets = [0];
//   objects.forEach((object, index) => {
//     offsets.push(Buffer.byteLength(pdf, "utf8"));
//     pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
//   });
//   const xref = Buffer.byteLength(pdf, "utf8");
//   pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
//   offsets.slice(1).forEach((offset) => { pdf += `${String(offset).padStart(10, "0")} 00000 n \n`; });
//   pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
//   return Buffer.from(pdf, "utf8");
// }

import Receipt from "@/models/Receipt";
import ReceiptCounter from "@/models/ReceiptCounter";
import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  renderToBuffer,
} from "@react-pdf/renderer";

import fs from "node:fs";
import path from "node:path";

type ReceiptDetails = {
  receiptNumber: string;
  issuedAt: Date | string;
  customerName?: string | null;
  customerEmail?: string | null;
  username?: string | null;
  postId: string;
  providerPaymentId: string;
  amountCents: number;
  currency: string;
  invoiceId?: string | null;
  invoiceUrl?: string | null;
};

function formatMoney(amountCents: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountCents / 100);
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
}

/* ---------------------------------- */
/* Receipt Database Creation           */
/* ---------------------------------- */

export async function createReceiptIfMissing(input: {
  paymentId: string;
  userId: string;
  postId: string;
  providerPaymentId: string;
  amountCents: number;
  currency: string;
  customerName?: string | null;
  customerEmail?: string | null;
  username?: string | null;
  invoiceUrl?: string | null;
  invoiceId?: string | null;
}) {
  const existing = await Receipt.findOne({
    paymentId: input.paymentId,
  }).lean();

  if (existing) {
    return existing;
  }

  const year = new Date().getUTCFullYear();

  const counter = await ReceiptCounter.findOneAndUpdate(
    { year },
    { $inc: { sequence: 1 } },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  if (!counter) {
    throw new Error("Unable to generate receipt number.");
  }

  const receiptNumber = `PB-${year}-${String(counter.sequence).padStart(
    6,
    "0",
  )}`;

  try {
    return await Receipt.create({
      ...input,
      provider: "dodo",
      receiptNumber,
      issuedAt: new Date(),
      receiptGenerated: true,
      receiptGeneratedAt: new Date(),
      invoiceUrl: input.invoiceUrl ?? null,
      invoiceId: input.invoiceId ?? null,
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      const receipt = await Receipt.findOne({
        paymentId: input.paymentId,
      }).lean();

      if (receipt) {
        return receipt;
      }
    }

    throw error;
  }
}

/* ---------------------------------- */
/* PDF Styling                         */
/* ---------------------------------- */

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#f5f5f7",
    padding: 36,
    fontFamily: "Helvetica",
    color: "#18181b",
  },

  document: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 30,
    border: "1 solid #e4e4e7",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingBottom: 24,
    borderBottom: "1 solid #e4e4e7",
  },

  brandSection: {
    flexDirection: "row",
    alignItems: "center",
  },

  logo: {
    width: 46,
    height: 46,
    borderRadius: 12,
    marginRight: 11,
  },

  logoFallback: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#d946ef",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  logoFallbackText: {
    color: "#ffffff",
    fontSize: 23,
    fontFamily: "Helvetica-Bold",
  },

  brand: {
    fontSize: 21,
    fontFamily: "Helvetica-Bold",
    color: "#18181b",
  },

  brandAccent: {
    color: "#d946ef",
  },

  tagline: {
    marginTop: 4,
    fontSize: 8,
    color: "#71717a",
  },

  receiptMeta: {
    alignItems: "flex-end",
  },

  receiptLabel: {
    fontSize: 8,
    color: "#71717a",
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  receiptNumber: {
    marginTop: 5,
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#18181b",
  },

  paidBadge: {
    marginTop: 9,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
    backgroundColor: "#dcfce7",
  },

  paidText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#166534",
  },

  heading: {
    marginTop: 28,
    fontSize: 24,
    fontFamily: "Helvetica-Bold",
    color: "#18181b",
  },

  subtitle: {
    marginTop: 7,
    maxWidth: 430,
    fontSize: 9.5,
    lineHeight: 1.5,
    color: "#71717a",
  },

  amountCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: 11,
    backgroundColor: "#fdf4ff",
    border: "1 solid #f5d0fe",
  },

  amountCaption: {
    fontSize: 8,
    color: "#a21caf",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  amount: {
    marginTop: 6,
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: "#a21caf",
  },

  section: {
    marginTop: 25,
  },

  sectionTitle: {
    marginBottom: 9,
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#18181b",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottom: "1 solid #f4f4f5",
  },

  detailLabel: {
    width: "40%",
    fontSize: 9,
    color: "#71717a",
  },

  detailValue: {
    width: "60%",
    fontSize: 9,
    color: "#27272a",
    textAlign: "right",
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    paddingTop: 14,
    borderTop: "1.5 solid #18181b",
  },

  totalLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
  },

  totalValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#a21caf",
  },

  informationBox: {
    marginTop: 24,
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#fafafa",
    border: "1 solid #e4e4e7",
  },

  informationTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#3f3f46",
  },

  informationText: {
    marginTop: 5,
    fontSize: 8,
    lineHeight: 1.5,
    color: "#71717a",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 26,
    paddingTop: 15,
    borderTop: "1 solid #e4e4e7",
  },

  footerText: {
    fontSize: 8,
    color: "#a1a1aa",
  },

  footerBrand: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#d946ef",
  },
});

/* ---------------------------------- */
/* Reusable Detail Row                 */
/* ---------------------------------- */

function DetailRow({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  if (!value) {
    return null;
  }

  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

/* ---------------------------------- */
/* Receipt Document                    */
/* ---------------------------------- */

function ReceiptDocument({
  receipt,
  logoSrc,
}: {
  receipt: ReceiptDetails;
  logoSrc?: string;
}) {
  const total = formatMoney(receipt.amountCents, receipt.currency);

  return (
    <Document
      title={`Photobid Receipt ${receipt.receiptNumber}`}
      author="Photobid.space"
      subject="Payment Receipt"
      creator="Photobid.space"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.document}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.brandSection}>
              {logoSrc ? (
                <Image src={logoSrc} style={styles.logo} />
              ) : (
                <View style={styles.logoFallback}>
                  <Text style={styles.logoFallbackText}>P</Text>
                </View>
              )}

              <View>
                <Text style={styles.brand}>
                  photobid
                  <Text style={styles.brandAccent}>.space</Text>
                </Text>

                <Text style={styles.tagline}>
                  Share. Discover. Get ranked.
                </Text>
              </View>
            </View>

            <View style={styles.receiptMeta}>
              <Text style={styles.receiptLabel}>Payment Receipt</Text>

              <Text style={styles.receiptNumber}>
                {receipt.receiptNumber}
              </Text>

              <View style={styles.paidBadge}>
                <Text style={styles.paidText}>PAID</Text>
              </View>
            </View>
          </View>

          {/* Introduction */}
          <Text style={styles.heading}>Thank you for your payment</Text>

          <Text style={styles.subtitle}>
            This receipt confirms your successful payment for a Photobid.space
            post publication.
          </Text>

          {/* Total amount */}
          <View style={styles.amountCard}>
            <Text style={styles.amountCaption}>Total amount paid</Text>
            <Text style={styles.amount}>{total}</Text>
          </View>

          {/* Customer information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Information</Text>

            <DetailRow
              label="Customer name"
              value={receipt.customerName || "Photobid customer"}
            />

            <DetailRow
              label="Email address"
              value={receipt.customerEmail}
            />

            <DetailRow
              label="Username"
              value={
                receipt.username ? `@${receipt.username}` : null
              }
            />
          </View>

          {/* Payment information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Details</Text>

            <DetailRow
              label="Description"
              value="Photobid post publication payment"
            />

            <DetailRow
              label="Payment date"
              value={`${formatDate(receipt.issuedAt)} UTC`}
            />

            <DetailRow
              label="Payment provider"
              value="Dodo Payments"
            />

            <DetailRow
              label="Payment type"
              value="One-time payment"
            />

            <DetailRow
              label="Payment status"
              value="Paid"
            />

            <DetailRow
              label="Currency"
              value={receipt.currency.toUpperCase()}
            />

            <DetailRow
              label="Post ID"
              value={receipt.postId}
            />

            <DetailRow
              label="Provider payment ID"
              value={receipt.providerPaymentId}
            />

            <DetailRow
              label="Invoice ID"
              value={receipt.invoiceId}
            />
          </View>

          {/* Total row */}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total paid</Text>
            <Text style={styles.totalValue}>{total}</Text>
          </View>

          {/* Information */}
          <View style={styles.informationBox}>
            <Text style={styles.informationTitle}>
              Questions or concerns?
            </Text>

            <Text style={styles.informationText}>
              This electronic receipt confirms the payment recorded by
              Photobid.space. For payment-related questions or concerns,
              contact space.photobid@gmail.com.
            </Text>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              © {new Date().getFullYear()} Photobid.space
            </Text>

            <Text style={styles.footerBrand}>photobid.space</Text>

            <Text style={styles.footerText}>
              Generated electronically
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}



/* ---------------------------------- */
/* PDF Generator                       */
/* ---------------------------------- */

export async function createReceiptPdf(
  receipt: ReceiptDetails,
) {
  // Logo stored at:
  // public/photobid-logo.png

  const logoSrc = path.join(
    process.cwd(),
    "public",
    "logo.png",
  );

  const pdfBuffer = await renderToBuffer(
    <ReceiptDocument
      receipt={receipt}
      logoSrc={logoSrc}
    />,
  );

  return pdfBuffer;
}