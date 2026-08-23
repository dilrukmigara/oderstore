/**
 * SMS utility using Notify.lk API
 * Documentation: https://notify.lk/api-docs
 *
 * To configure:
 * 1. Sign up at https://notify.lk
 * 2. Get your User ID and API Key from the dashboard
 * 3. Set NOTIFYLK_USER_ID, NOTIFYLK_API_KEY, NOTIFYLK_SENDER_ID in .env
 * 4. Set SHOP_PHONE to the shop's phone number for admin alerts
 */

const NOTIFYLK_BASE_URL = "https://app.notify.lk/api/v1/send";

interface SmsResult {
  success: boolean;
  message: string;
}

async function sendSms(to: string, message: string): Promise<SmsResult> {
  const userId = process.env.NOTIFYLK_USER_ID;
  const apiKey = process.env.NOTIFYLK_API_KEY;
  const senderId = process.env.NOTIFYLK_SENDER_ID || "NotifyDEMO";

  if (!userId || !apiKey) {
    console.log(`[SMS Mock] To: ${to}\nMessage: ${message}`);
    return { success: true, message: "SMS mocked (no credentials configured)" };
  }

  try {
    const params = new URLSearchParams({
      user_id: userId,
      api_key: apiKey,
      sender_id: senderId,
      to: to.replace(/^0/, "94"), // Convert 07x to 947x format
      message,
    });

    const response = await fetch(`${NOTIFYLK_BASE_URL}?${params.toString()}`);
    const data = await response.json();

    if (data.status === "success") {
      return { success: true, message: "SMS sent successfully" };
    } else {
      console.error("[SMS Error]", data);
      return { success: false, message: data.message || "SMS failed" };
    }
  } catch (error) {
    console.error("[SMS Error]", error);
    return { success: false, message: "SMS sending failed" };
  }
}

/** SMS sent to customer when order is placed */
export async function sendOrderConfirmationSms(params: {
  phone: string;
  customerName: string;
  orderNumber: string;
  items: { name: string; quantity: number }[];
  total: number;
}): Promise<SmsResult> {
  const itemsSummary = params.items
    .slice(0, 3)
    .map((i) => `${i.name} x${i.quantity}`)
    .join(", ");

  const message = `Chamlee Grocery: Your order ${params.orderNumber} has been received. Items: ${itemsSummary}. Total: Rs. ${params.total.toLocaleString()}. Please visit the shop to collect your order.`;

  return sendSms(params.phone, message);
}

/** SMS sent to shop admin when new order is placed */
export async function sendNewOrderAdminSms(params: {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: { name: string; quantity: number }[];
  total: number;
}): Promise<SmsResult> {
  const shopPhone = process.env.SHOP_PHONE;
  if (!shopPhone) {
    console.log("[SMS Admin] SHOP_PHONE not configured, skipping admin SMS");
    return { success: true, message: "Admin SMS skipped (no shop phone configured)" };
  }

  const itemsSummary = params.items
    .slice(0, 3)
    .map((i) => `${i.name} x${i.quantity}`)
    .join(", ");

  const message = `NEW ORDER - ${params.orderNumber}. Customer: ${params.customerName}. Phone: ${params.customerPhone}. Items: ${itemsSummary}. Total: Rs. ${params.total.toLocaleString()}. Check Admin Dashboard.`;

  return sendSms(shopPhone, message);
}

/** SMS sent to customer when order is ready for collection */
export async function sendReadyForCollectionSms(params: {
  phone: string;
  orderNumber: string;
}): Promise<SmsResult> {
  const message = `Chamlee Grocery: Your order ${params.orderNumber} is ready for collection. Please visit the shop and provide your Order Number.`;

  return sendSms(params.phone, message);
}
