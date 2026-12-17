import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from './ui/Button';
import { SERVICE_DETAILS } from '../data/services';
import { useAuth } from '../context/AuthContext';

export function LuxuryNavbar() {
  const [open, setOpen] = useState(false);
  const [srvOpen, setSrvOpen] = useState(false);
  const { user, accountType, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-ivory/85 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="-ml-1 rounded-md px-1 py-1 no-underline">
          <BrandLogo size="sm" />
        </Link>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
          <Link
            to="/"
            className="rounded-full px-3.5 py-1.5 text-sm text-charcoal/80 no-underline transition-colors hover:bg-cream hover:text-charcoal"
          >
            Home
          </Link>
          <Link
            to="/about"
            className="rounded-full px-3.5 py-1.5 text-sm text-charcoal/80 no-underline transition-colors hover:bg-cream hover:text-charcoal"
          >
            About
          </Link>

          {/* Services Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setSrvOpen(true)}
            onMouseLeave={() => setSrvOpen(false)}
          >
            <button
              type="button"
              onClick={() => setSrvOpen(!srvOpen)}
              className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm text-charcoal/80 transition-colors hover:bg-cream hover:text-charcoal"
            >
              <span>Services</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {srvOpen && (
              <div className="absolute left-0 top-full pt-2 w-72">
                <div className="rounded-2xl bg-white p-2 shadow-xl ring-1 ring-hairline">
                  {SERVICE_DETAILS.map((s) => (
                    <Link
                      key={s.slug}
                      to={`/services/info/${s.slug}`}
                      onClick={() => setSrvOpen(false)}
                      className="block rounded-xl px-3.5 py-2 text-sm text-charcoal no-underline transition-colors hover:bg-cream hover:text-burgundy"
                    >
                      {s.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/faq"
            className="rounded-full px-3.5 py-1.5 text-sm text-charcoal/80 no-underline transition-colors hover:bg-cream hover:text-charcoal"
          >
            FAQ
          </Link>
          <Link
            to="/contact"
            className="rounded-full px-3.5 py-1.5 text-sm text-charcoal/80 no-underline transition-colors hover:bg-cream hover:text-charcoal"
          >
            Contact
          </Link>
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(accountType === 'admin' ? '/admin' : '/dashboard')}
              >
                <LayoutDashboard className="h-4 w-4 text-burgundy" />
                {accountType === 'admin' ? 'Admin Panel' : 'Client Portal'}
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-charcoal/80 no-underline transition-colors hover:bg-cream hover:text-charcoal inline-flex items-center gap-1.5"
              >
                <User className="h-4 w-4" />
                Client Login
              </Link>
              <Link to="/contact" className="no-underline">
                <Button variant="primary" size="sm">
                  Book Consultation
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle Menu"
          onClick={() => setOpen(!open)}
          className="lg:hidden rounded-full border border-hairline bg-white p-2 text-charcoal"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-hairline bg-ivory px-4 py-4 space-y-1.5">
          {[
            { label: 'Home', to: '/' },
            { label: 'About', to: '/about' },
            { label: 'Services', to: '/#services' },
            { label: 'FAQ', to: '/faq' },
            { label: 'Contact', to: '/contact' },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              onClick={() => setOpen(false)}
              className="block rounded-full px-4 py-2 text-sm font-medium text-charcoal no-underline hover:bg-cream"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-hairline flex flex-col gap-2">
            {user ? (
              <>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setOpen(false);
                    navigate(accountType === 'admin' ? '/admin' : '/dashboard');
                  }}
                >
                  {accountType === 'admin' ? 'Admin Panel' : 'My Dashboard'}
                </Button>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="no-underline">
                  <Button variant="outline" size="sm" className="w-full">
                    Client Login
                  </Button>
                </Link>
                <Link to="/contact" onClick={() => setOpen(false)} className="no-underline">
                  <Button variant="primary" size="sm" className="w-full">
                    Book Consultation
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
