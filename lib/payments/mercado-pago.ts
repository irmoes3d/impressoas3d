import "server-only";

const SITE_URL = "https://www.irmoes3d.shop";
const WEBHOOK_URL = `${SITE_URL}/api/payments/mercado-pago/webhook`;

export interface MercadoPagoPixResult {
  providerPaymentId: string;
  pixQrCode?: string;
  pixQrCodeBase64?: string;
  ticketUrl?: string;
}

export interface MercadoPagoCheckoutResult {
  preferenceId: string;
  checkoutUrl: string;
}

export async function createMercadoPagoPixPayment(input: {
  orderId: string;
  orderCode: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  documentDigits: string;
}): Promise<MercadoPagoPixResult | null> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) return null;

  const parts = input.customerName.trim().split(/\s+/);
  const firstName = parts[0] || "Cliente";
  const lastName = parts.slice(1).join(" ") || firstName;

  const res = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": input.orderId,
    },
    body: JSON.stringify({
      transaction_amount: input.amount,
      description: `Pedido ${input.orderCode} — Irmãos 3D`,
      payment_method_id: "pix",
      external_reference: input.orderId,
      notification_url: WEBHOOK_URL,
      payer: {
        email: input.customerEmail,
        first_name: firstName,
        last_name: lastName,
        identification: {
          type: input.documentDigits.length === 14 ? "CNPJ" : "CPF",
          number: input.documentDigits,
        },
      },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[mercado-pago] pix error:", res.status, errText.slice(0, 400));
    return null;
  }

  const data = (await res.json()) as {
    id?: number | string;
    point_of_interaction?: {
      transaction_data?: {
        qr_code?: string;
        qr_code_base64?: string;
        ticket_url?: string;
      };
    };
  };

  if (!data.id) return null;
  const tx = data.point_of_interaction?.transaction_data;
  return {
    providerPaymentId: String(data.id),
    pixQrCode: tx?.qr_code,
    pixQrCodeBase64: tx?.qr_code_base64,
    ticketUrl: tx?.ticket_url,
  };
}

export async function createMercadoPagoCheckoutPreference(input: {
  orderId: string;
  orderCode: string;
  amount: number;
  customerName: string;
}): Promise<MercadoPagoCheckoutResult | null> {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) return null;

  const orderUrl = `${SITE_URL}/pedido/${input.orderId}`;
  const res = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [
        {
          id: input.orderCode,
          title: `Pedido ${input.orderCode} — Irmãos 3D`,
          quantity: 1,
          currency_id: "BRL",
          unit_price: input.amount,
        },
      ],
      payer: {
        name: input.customerName,
      },
      external_reference: input.orderId,
      notification_url: WEBHOOK_URL,
      back_urls: {
        success: orderUrl,
        pending: orderUrl,
        failure: orderUrl,
      },
      auto_return: "approved",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.error("[mercado-pago] preference error:", res.status, errText.slice(0, 400));
    return null;
  }

  const data = (await res.json()) as { id?: string; init_point?: string };
  if (!data.id || !data.init_point) return null;
  return { preferenceId: data.id, checkoutUrl: data.init_point };
}
