// Tabela dos Correios para pequenos objetos com origem em Sorocaba - SP.
// Frete por conta do cliente, com opção de retirada grátis para Sorocaba (CEPs 18000-000 a 18109-999).

export interface ShippingOption {
  id: string;
  carrier: string;
  service: string;
  cost: number;
  deadlineDays: number;
}

interface CorreiosBand {
  mini: number;
  pac300: number;
  pac500: number;
  pac1000: number;
  pacExtraKg: number;
  pacDays: number;
  sedex300: number;
  sedex500: number;
  sedex1000: number;
  sedexExtraKg: number;
  sedexDays: number;
}

const BANDS: Record<"sp" | "sudeste" | "sul" | "centro_oeste" | "nordeste" | "norte", CorreiosBand> = {
  sp: {
    mini: 14.9,
    pac300: 19.9,
    pac500: 22.5,
    pac1000: 25.9,
    pacExtraKg: 5,
    pacDays: 5,
    sedex300: 24.9,
    sedex500: 27.9,
    sedex1000: 31.9,
    sedexExtraKg: 7,
    sedexDays: 2,
  },
  sudeste: {
    mini: 18.9,
    pac300: 24.9,
    pac500: 27.9,
    pac1000: 31.9,
    pacExtraKg: 7,
    pacDays: 7,
    sedex300: 38.9,
    sedex500: 43.9,
    sedex1000: 49.9,
    sedexExtraKg: 10,
    sedexDays: 3,
  },
  sul: {
    mini: 19.9,
    pac300: 26.9,
    pac500: 29.9,
    pac1000: 33.9,
    pacExtraKg: 7,
    pacDays: 8,
    sedex300: 42.9,
    sedex500: 47.9,
    sedex1000: 54.9,
    sedexExtraKg: 11,
    sedexDays: 4,
  },
  centro_oeste: {
    mini: 21.9,
    pac300: 29.9,
    pac500: 33.9,
    pac1000: 38.9,
    pacExtraKg: 8,
    pacDays: 9,
    sedex300: 49.9,
    sedex500: 55.9,
    sedex1000: 63.9,
    sedexExtraKg: 13,
    sedexDays: 4,
  },
  nordeste: {
    mini: 24.9,
    pac300: 35.9,
    pac500: 39.9,
    pac1000: 46.9,
    pacExtraKg: 10,
    pacDays: 11,
    sedex300: 59.9,
    sedex500: 67.9,
    sedex1000: 76.9,
    sedexExtraKg: 15,
    sedexDays: 5,
  },
  norte: {
    mini: 27.9,
    pac300: 39.9,
    pac500: 44.9,
    pac1000: 52.9,
    pacExtraKg: 12,
    pacDays: 13,
    sedex300: 68.9,
    sedex500: 77.9,
    sedex1000: 88.9,
    sedexExtraKg: 17,
    sedexDays: 6,
  },
};

export function isSorocabaCep(cep: string): boolean {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) return false;
  const num = Number(digits);
  return num >= 18000000 && num <= 18109999;
}

function getRegionBand(cep: string): CorreiosBand {
  const digits = cep.replace(/\D/g, "");
  const prefix2 = Number(digits.slice(0, 2));
  if (prefix2 >= 1 && prefix2 <= 19) return BANDS.sp;
  if (prefix2 >= 20 && prefix2 <= 39) return BANDS.sudeste;
  if (prefix2 >= 80 && prefix2 <= 99) return BANDS.sul;
  if (prefix2 >= 70 && prefix2 <= 79) return BANDS.centro_oeste;
  if (prefix2 >= 66 && prefix2 <= 69) return BANDS.norte;
  return BANDS.nordeste;
}

function priceByWeight(weightGrams: number, p300: number, p500: number, p1000: number, extraKg: number): number {
  const w = Math.max(1, weightGrams);
  if (w <= 300) return p300;
  if (w <= 500) return p500;
  if (w <= 1000) return p1000;
  const extraKgs = Math.ceil((w - 1000) / 1000);
  return Math.round((p1000 + extraKgs * extraKg) * 100) / 100;
}

export const PICKUP_SOROCABA: ShippingOption = {
  id: "retirada_sorocaba",
  carrier: "Retirada em Sorocaba",
  service: "Retirar pessoalmente em Sorocaba - SP (sem frete)",
  cost: 0,
  deadlineDays: 0,
};

export function calculateShipping(cep: string, weightGrams: number): ShippingOption[] {
  const digits = cep.replace(/\D/g, "");
  if (digits.length !== 8) {
    return [PICKUP_SOROCABA];
  }

  const band = getRegionBand(digits);
  const pac = priceByWeight(weightGrams, band.pac300, band.pac500, band.pac1000, band.pacExtraKg);
  const sedex = priceByWeight(weightGrams, band.sedex300, band.sedex500, band.sedex1000, band.sedexExtraKg);

  const deliveryOptions: ShippingOption[] = [];

  if (weightGrams <= 300) {
    deliveryOptions.push({
      id: "mini_envios",
      carrier: "Correios",
      service: "Mini Envios (pequenos objetos até 300g)",
      cost: band.mini,
      deadlineDays: band.pacDays,
    });
  }

  deliveryOptions.push(
    { id: "pac", carrier: "Correios", service: "PAC", cost: pac, deadlineDays: band.pacDays },
    { id: "sedex", carrier: "Correios", service: "SEDEX", cost: sedex, deadlineDays: band.sedexDays }
  );

  return isSorocabaCep(digits)
    ? [PICKUP_SOROCABA, ...deliveryOptions]
    : [...deliveryOptions, PICKUP_SOROCABA];
}
