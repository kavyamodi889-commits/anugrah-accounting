import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function LuxuryFooter() {
  return (
    <footer className="border-t border-hairline bg-beige/80 text-charcoal">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Clarity in Numbers. Confidence in Business. Professional accounting,
              taxation, registration, and statutory compliance services in Gujarat.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-charcoal mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-muted list-none p-0 m-0">
              <li><Link to="/services/info/accounting-and-bookkeeping" className="text-muted no-underline hover:text-gold-dark">Accounting &amp; Bookkeeping</Link></li>
              <li><Link to="/services/info/income-tax-return-filing" className="text-muted no-underline hover:text-gold-dark">Income Tax Return Filing</Link></li>
              <li><Link to="/services/info/gst-registration" className="text-muted no-underline hover:text-gold-dark">GST Registration</Link></li>
              <li><Link to="/services/info/gst-return-filing" className="text-muted no-underline hover:text-gold-dark">GST Return Filing</Link></li>
              <li><Link to="/services/info/cma-data-preparation" className="text-muted no-underline hover:text-gold-dark">CMA Data Preparation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-charcoal mb-4">Portals &amp; Legal</h4>
            <ul className="space-y-2 text-sm text-muted list-none p-0 m-0">
              <li><Link to="/login" className="text-muted no-underline hover:text-gold-dark">Client Portal</Link></li>
              <li><Link to="/admin/login" className="text-muted no-underline hover:text-gold-dark">Admin Portal</Link></li>
              <li><Link to="/about" className="text-muted no-underline hover:text-gold-dark">About Us</Link></li>
              <li><Link to="/faq" className="text-muted no-underline hover:text-gold-dark">FAQ</Link></li>
              <li><Link to="/privacy-policy" className="text-muted no-underline hover:text-gold-dark">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-muted no-underline hover:text-gold-dark">Terms &amp; Conditions</Link></li>
              <li><Link to="/refund-policy" className="text-muted no-underline hover:text-gold-dark">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-base font-semibold text-charcoal mb-4">Office Contact</h4>
            <ul className="space-y-3 text-sm text-muted list-none p-0 m-0">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                <span>Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-gold-dark shrink-0" />
                <span>Mayur Patel: +91 80006 87342</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-gold-dark shrink-0" />
                <span>anugrah0369@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-gold-dark shrink-0" />
                <span>Mon – Sat: 10:00 AM – 6:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-hairline pt-6 text-xs text-muted">
          <p className="mb-0">&copy; {new Date().getFullYear()} Anugrah Accounting Service. All rights reserved.</p>
          <p className="mb-0 font-editorial italic text-sm text-charcoal/80">
            Clarity in Numbers. Confidence in Business.
          </p>
        </div>
      </div>
    </footer>
  );
}
