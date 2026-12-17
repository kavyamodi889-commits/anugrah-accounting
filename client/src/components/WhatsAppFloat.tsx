import React from 'react';
import { MessageCircle } from 'lucide-react';

interface WhatsAppFloatProps {
  message?: string;
}

export function WhatsAppFloat({
  message = 'Hello Anugrah Accounting Service, I would like to enquire about your accounting and tax services.',
}: WhatsAppFloatProps) {
  const url = `https://wa.me/918000687342?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp with Anugrah Accounting"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-charcoal px-4 py-3 text-sm font-medium text-ivory shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-gold-dark hover:text-white"
    >
      <MessageCircle className="h-5 w-5 text-gold" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
