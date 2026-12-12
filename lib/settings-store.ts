"use client";

import { getWhatsappNumber } from "@/lib/whatsapp";

// Fallback local: garante que os dados de contato da loja editados no painel
// reflitam no site (Header/Footer/Contato) mesmo antes de existir uma tabela
// de configurações no Supabase. Lido por lib/hooks/useStoreSettings.ts.
const KEY = "2irmaos:store-settings";

export interface StoreSettings {
  storeName: string;
  email: string;
  whatsapp: string;
  instagram: string;
  address: string;
  businessHours: string;
  cnpj: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "2 Irmãos Impressões 3D",
  email: "irmoes3d@outlook.com",
  whatsapp: getWhatsappNumber(),
  instagram: "@2irmaosimpressoes3d",
  address: "Atendimento para todo o Brasil",
  businessHours: "Segunda a sexta, 9h às 18h",
  cnpj: "",
};

export function getStoredSettings(): StoreSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const stored = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as StoreSettings;
    let changed = false;
    if (stored.email === "contato@2irmaosimpressoes3d.com.br") {
      stored.email = DEFAULT_SETTINGS.email;
      changed = true;
    }
    if (!stored.whatsapp || stored.whatsapp === "5511999999999") {
      stored.whatsapp = DEFAULT_SETTINGS.whatsapp;
      changed = true;
    }
    if (changed) {
      localStorage.setItem(KEY, JSON.stringify(stored));
    }
    return stored;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStoredSettings(settings: StoreSettings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}
