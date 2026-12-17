import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function LuxuryFooter() {
  return (
    <footer className="bg-charcoal text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <BrandLogo inverted />
            <p className="mt-4 text-sm leading-relaxed text-taupe">
              Financial Clarity. Business Confidence. Thoughtful accounting, taxation,
              registration, and statutory compliance services from Karamsad, Gujarat.
            </p>
          </div>

          <div>
            <h4 className="font-serif text-lg font-normal text-ivory mb-4">Services</h4>
            <ul className="space-y-2 text-sm text-taupe list-none p-0 m-0">
              <li><Link to="/services/info/accounting-and-bookkeeping" className="text-taupe no-underline hover:text-ivory">Accounting &amp; Bookkeeping</Link></li>
              <li><Link to="/services/info/income-tax-return-filing" className="text-taupe no-underline hover:text-ivory">Income Tax Return Filing</Link></li>
              <li><Link to="/services/info/gst-registration" className="text-taupe no-underline hover:text-ivory">GST Registration</Link></li>
              <li><Link to="/services/info/gst-return-filing" className="text-taupe no-underline hover:text-ivory">GST Return Filing</Link></li>
              <li><Link to="/services/info/cma-data-preparation" className="text-taupe no-underline hover:text-ivory">CMA Data Preparation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-normal text-ivory mb-4">Portals &amp; Legal</h4>
            <ul className="space-y-2 text-sm text-taupe list-none p-0 m-0">
              <li><Link to="/login" className="text-taupe no-underline hover:text-ivory">Client Portal</Link></li>
              <li><Link to="/admin/login" className="text-taupe no-underline hover:text-ivory">Admin Portal</Link></li>
              <li><Link to="/about" className="text-taupe no-underline hover:text-ivory">About Us</Link></li>
              <li><Link to="/faq" className="text-taupe no-underline hover:text-ivory">FAQ</Link></li>
              <li><Link to="/privacy-policy" className="text-taupe no-underline hover:text-ivory">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-taupe no-underline hover:text-ivory">Terms &amp; Conditions</Link></li>
              <li><Link to="/refund-policy" className="text-taupe no-underline hover:text-ivory">Refund Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-serif text-lg font-normal text-ivory mb-4">Office Contact</h4>
            <ul className="space-y-3 text-sm text-taupe list-none p-0 m-0">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-rose shrink-0 mt-0.5" />
                <span>Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-rose shrink-0" />
                <span>Mayur Patel: +91 80006 87342</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-rose shrink-0" />
                <span>anugrah0369@gmail.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-rose shrink-0" />
                <span>Mon – Sat: 10:00 AM – 6:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-taupe">
          <p className="mb-0">&copy; {new Date().getFullYear()} Anugrah Accounting Service. All rights reserved.</p>
          <p className="mb-0 font-editorial italic text-sm text-rose">
            Financial Clarity. Business Confidence.
          </p>
        </div>
      </div>
    </footer>
  );
}
