"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl, COMPANY } from "@/lib/company";

export function WhatsAppFloat() {
  const url = buildWhatsAppUrl(
    `Hello ${COMPANY.name}, I would like to inquire about a solar / electrical engineering project.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Anyipowatech101 on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
