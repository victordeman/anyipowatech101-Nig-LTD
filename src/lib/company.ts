import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { PackageTier, ProjectCategory, QuoteStatus } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const COMPANY = {
  name: "Anyipowatech101 Nig LTD",
  shortName: "Anyipowatech101",
  tagline: "Solar PV, Parallel Inverter Storage & Electrical Engineering Across Nigeria",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+234 803 668 8141",
  phoneSecondary: process.env.NEXT_PUBLIC_CONTACT_PHONE_2 || "+234 901 094 4575",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2348036688141").replace(/\D/g, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@anyipowatech101.com",
  address: "No 45 Bedewright Street, Uwani, Enugu, Nigeria",
  coverage: "Lagos, Abuja (FCT), Enugu, Port Harcourt & Nationwide Nigeria",
  leadTitle: "Founder & Lead Electrical Engineer",
};

export function buildWhatsAppUrl(message: string): string {
  const num = COMPANY.whatsappNumber || "2348036688141";
  return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a WhatsApp deep link to a CUSTOMER's phone number (used by staff when
 * replying to a quote). Normalizes Nigerian formats: 0803... → 234803...;
 * +234 / 234 numbers are kept as-is. Returns null when no usable digits exist.
 */
export function buildCustomerWhatsAppUrl(phone: string, message: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("0")) {
    digits = `234${digits.slice(1)}`;
  }
  if (digits.length < 10) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatNgn(amount: number | null | undefined): string {
  if (amount == null) return "Request Quote";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const PROJECT_CATEGORY_LABELS: Record<ProjectCategory, string> = {
  SOLAR_RESIDENTIAL: "Residential Solar",
  SOLAR_COMMERCIAL: "Commercial & Canopy Solar",
  INVERTER_STORAGE: "Inverter & LiFePO4 Storage",
  ELECTRICAL_ENGINEERING: "Electrical & Conduit Engineering",
  TRANSFORMER_HV: "Transformer & HV Utility",
  LIGHTING_POP: "Architectural POP & LED Lighting",
};

export const PACKAGE_TIER_LABELS: Record<PackageTier, string> = {
  RESIDENTIAL: "Residential",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  HARDWARE_SUPPLY: "Hardware Supply",
};

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  NEW: "Request Received",
  SURVEY_SCHEDULED: "Site Survey Scheduled",
  QUOTED: "Formal Quote Sent",
  APPROVED: "Approved",
  IN_PROGRESS: "Installation In Progress",
  COMPLETED: "Completed & Commissioned",
  ARCHIVED: "Archived",
};

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
] as const;

export const SERVICE_OPTIONS = [
  "Residential Solar & Inverter System",
  "Commercial Parallel Power Room (20kVA–100kVA+)",
  "Steel Carport / Ground-Mount Solar Canopy",
  "10kWh 48V LiFePO4 Battery Supply (Retail / Bulk)",
  "New-Build Electrical Conduit & Site Engineering",
  "High-Voltage / Distribution Transformer Servicing",
  "Architectural POP & Geometric LED Lighting",
] as const;
