import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from './ui/Button';
import { useAuth } from '../context/AuthContext';

export function LuxuryNavbar() {
  const [open, setOpen] = useState(false);
  const { user, accountType, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const links = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Services', href: '/#services' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-ivory/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="-ml-1 rounded-md px-1 py-1 no-underline">
          <BrandLogo size="sm" />
        </Link>

        <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
          {links.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-full px-3.5 py-1.5 text-[0.875rem] tracking-[-0.005em] text-charcoal/80 no-underline transition-colors duration-200 hover:bg-beige hover:text-charcoal"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {user ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(accountType === 'admin' ? '/admin' : '/dashboard')}
              >
                <LayoutDashboard className="h-4 w-4 text-gold-dark" />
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
                className="rounded-full px-3.5 py-1.5 text-[0.875rem] font-medium text-charcoal/80 no-underline transition-colors hover:bg-beige hover:text-charcoal inline-flex items-center gap-1.5"
              >
                <User className="h-4 w-4" />
                Client Login
              </Link>
              <a href="/#contact" className="no-underline">
                <Button variant="primary" size="sm">
                  Book Consultation
                </Button>
              </a>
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
          {links.map((item) => (
            <a
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block rounded-full px-4 py-2 text-sm font-medium text-charcoal no-underline hover:bg-beige"
            >
              {item.label}
            </a>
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
                <a href="/#contact" onClick={() => setOpen(false)} className="no-underline">
                  <Button variant="primary" size="sm" className="w-full">
                    Book Consultation
                  </Button>
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
