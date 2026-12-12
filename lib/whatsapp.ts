const FALLBACK_NUMBER = "5515997019507";

export function getWhatsappNumber() {
  const envNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  if (!envNumber || envNumber === "5511999999999") return FALLBACK_NUMBER;
  return envNumber;
}

export function buildWhatsappLink(message: string, number = getWhatsappNumber()) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export const WHATSAPP_MESSAGES = {
  default: "Olá! Vim pelo site da 2 Irmãos Impressões 3D e gostaria de mais informações.",
  product: (name: string) => `Olá! Tenho interesse no produto ${name}.`,
  quote: "Olá! Gostaria de conversar sobre meu projeto de impressão 3D.",
  business: "Olá! Gostaria de solicitar um orçamento empresarial para impressão 3D.",
  order: (code: string) => `Olá! Gostaria de saber mais sobre o meu pedido ${code}.`,
};
