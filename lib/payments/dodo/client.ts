import DodoPayments from "dodopayments";

export const PAYMENT_CURRENCY = "USD";

function getEnvironment() {
  const environment = (process.env.DODO_ENVIRONMENT ?? "test").trim().toLowerCase();
  if (environment === "test" || environment === "test_mode") return "test_mode" as const;
  if (environment === "live" || environment === "live_mode" || environment === "production") return "live_mode" as const;
  throw new Error("DODO_ENVIRONMENT must be either test or live.");
}

function getRequiredEnvironment(name: "DODO_API_KEY" | "DODO_WEBHOOK_SECRET" | "DODO_PRODUCT_ID" | "NEXT_PUBLIC_APP_URL") {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

let cachedDodoClient: DodoPayments | null = null;

export function getDodoClient() {
  if (cachedDodoClient) return cachedDodoClient;
  cachedDodoClient = new DodoPayments({
    bearerToken: getRequiredEnvironment("DODO_API_KEY"),
    webhookKey: getRequiredEnvironment("DODO_WEBHOOK_SECRET"),
    environment: getEnvironment(),
    maxRetries: 0,
    timeout: 20_000,
  });
  return cachedDodoClient;
}

export function getDodoProductId() {
  return getRequiredEnvironment("DODO_PRODUCT_ID");
}

export function getAppUrl() {
  return getRequiredEnvironment("NEXT_PUBLIC_APP_URL").replace(/\/$/, "");
}