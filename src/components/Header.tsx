"use client";
import { useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import Image from 'next/image';

export default function Header() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const totalItems = useCartStore((s) => s.totalItems());
  const fetchCart = useCartStore((s) => s.fetchCart);

  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (status === 'authenticated') {
      fetchCart();
    }
  }, [status, fetchCart]);

  const handleLanguageChange = (newLocale: string) => {
    router.replace(pathname, { locale: newLocale });
  };

  const linkStyle = (active: boolean) => ({
    color: active ? 'var(--color-terracotta)' : 'var(--color-muted)',
    fontFamily: 'var(--font-body)',
    borderBottom: active ? '2px solid var(--color-terracotta)' : '2px solid transparent',
    paddingBottom: '4px',
    transition: 'color 0.2s ease, border-color 0.2s ease',
  });

  return (
    <header
      style={{ backgroundColor: '#ffffff', borderBottom: '1px solid var(--color-sand)' }}
      className="w-full sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex-shrink-0">
          <Link
            href="/"
            className="flex items-center gap-2 transition-opacity hover:opacity-90 animate-fade-in"
          >
            <Image
              src="/letitbeans-logo.svg"
              alt="Let It Beans Logo"
              width={48}
              height={48}
              className="w-12 h-12 object-contain"
            />
          </Link>
        </div>
        <nav className="hidden md:flex space-x-6">
          <Link
            href="/"
            className="text-sm font-medium transition-colors hover:text-[var(--color-ink)]"
            style={linkStyle(pathname === '/')}
          >
            Home
          </Link>
          <Link
            href="/products"
            className="text-sm font-medium transition-colors hover:text-[var(--color-ink)]"
            style={linkStyle(pathname === '/products' || pathname.startsWith('/products/'))}
          >
            Shop
          </Link>
          <Link
            href="/#contact"
            className="text-sm font-medium transition-colors hover:text-[var(--color-ink)]"
            style={linkStyle(pathname === '/#contact')}
          >
            Contact
          </Link>
          {status === 'authenticated' && (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium transition-colors hover:text-[var(--color-ink)]"
                style={linkStyle(pathname === '/dashboard')}
              >
                My Orders
              </Link>
              {(session?.user?.role === 'admin' || session?.user?.role === 'admin_readonly') && (
                <Link
                  href="/admin/orders"
                  className="text-sm font-medium transition-colors hover:text-[var(--color-ink)]"
                  style={linkStyle(pathname.startsWith('/admin'))}
                >
                  Store Manager
                </Link>
              )}
            </>
          )}
        </nav>
        <div className="flex items-center space-x-4 md:space-x-6">
          {/* Language Selection Dropdown (Desktop) */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="animate-fade-in text-xs font-bold transition-colors hover:text-[var(--color-ink)] cursor-pointer"
              style={{ color: 'var(--color-muted)', fontFamily: 'var(--font-heading)', background: 'none', border: 'none', padding: '4px 8px' }}
            >
              {locale.toUpperCase()}
            </button>
            {langDropdownOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangDropdownOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-24 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 animate-slide-down">
                  <button
                    onClick={() => {
                      handleLanguageChange('en');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-gray-50 transition-colors ${locale === 'en' ? 'text-[var(--color-terracotta)] bg-orange-50/20' : 'text-[var(--color-muted)]'
                      }`}
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    English
                  </button>
                  <button
                    onClick={() => {
                      handleLanguageChange('th');
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-bold hover:bg-gray-50 transition-colors ${locale === 'th' ? 'text-[var(--color-terracotta)] bg-orange-50/20' : 'text-[var(--color-muted)]'
                      }`}
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    ไทย (TH)
                  </button>
                </div>
              </>
            )}
          </div>

          <Link
            href="/cart"
            className="relative transition-colors hover:text-[var(--color-terracotta)]"
            style={{ color: 'var(--color-muted)' }}
            aria-label="Shopping cart"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" /></svg>
            {mounted && totalItems > 0 && (
              <span
                className="absolute -top-2 -right-2 text-xs font-bold w-4 h-4 flex items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--color-terracotta)', color: '#fff', fontFamily: 'var(--font-mono)' }}
              >
                {totalItems}
              </span>
            )}
          </Link>

          {status === 'authenticated' ? (
            <div className="relative">
              <button
                onClick={() => setAvatarDropdownOpen(!avatarDropdownOpen)}
                className="relative animate-fade-in transition-all duration-200 hover:opacity-90 flex items-center justify-center rounded-full overflow-hidden w-8.5 h-8.5 flex-shrink-0 focus:outline-none cursor-pointer"
                style={{ backgroundColor: 'var(--color-sand)', border: 'none' }}
                aria-label="User menu"
              >
                {session?.user?.image ? (
                  <Image src={session.user.image} alt="Avatar" width={34} height={34} className="object-cover w-full h-full" />
                ) : (
                  <span className="text-sm font-bold">☕</span>
                )}
              </button>

              {avatarDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAvatarDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-46 bg-white border border-gray-200 rounded-lg shadow-lg py-1.5 z-50 animate-slide-down">
                    <div className="px-4 py-2 mb-1 flex items-center gap-2">
                      <svg className="w-3.5 h-3.5 text-[var(--color-muted)] flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                      </svg>
                      <p className="text-xs font-bold text-[var(--color-muted)] truncate">{session?.user?.name || 'User'}</p>
                    </div>
                    <hr className="border-t border-gray-200 mx-2 mb-1.5" />
                    <Link
                      href="/profile"
                      onClick={() => setAvatarDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-gray-50 transition-colors w-full"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      Account Settings
                    </Link>
                    <button
                      onClick={() => {
                        setAvatarDropdownOpen(false);
                        signOut({ callbackUrl: '/' });
                      }}
                      className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs font-bold text-[var(--color-muted)] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      style={{ fontFamily: 'var(--font-heading)' }}
                    >
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                      </svg>
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : status === 'unauthenticated' ? (
            <Link
              href="/login"
              className="text-sm font-bold transition-all px-3 py-1.5 md:px-4 md:py-2 rounded-lg text-white hover:opacity-90 animate-fade-in"
              style={{ backgroundColor: 'var(--color-terracotta)', fontFamily: 'var(--font-heading)' }}
            >
              Sign In
            </Link>
          ) : (
            <div className="w-8.5 h-8.5 rounded-full bg-gray-100 animate-pulse flex-shrink-0" />
          )}

          {/* Mobile Hamburger Menu */}
          <div className="relative md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-[var(--color-muted)] hover:text-[var(--color-ink)] transition-colors focus:outline-none p-1"
              aria-label="Open mobile menu"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h18M3 6h18M3 18h18" />
                )}
              </svg>
            </button>

            {mobileMenuOpen && (
              <>
                <div className="fixed inset-0 z-40 mt-16" onClick={() => setMobileMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-xl py-2 z-50 animate-slide-down flex flex-col">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-gray-50 transition-colors"
                  >
                    Home
                  </Link>
                  <Link
                    href="/products"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-gray-50 transition-colors"
                  >
                    Shop
                  </Link>
                  <Link
                    href="/#contact"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-gray-50 transition-colors"
                  >
                    Contact
                  </Link>
                  {status === 'authenticated' && (
                    <>
                      <Link
                        href="/dashboard"
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-gray-50 transition-colors"
                      >
                        My Orders
                      </Link>
                      {(session?.user?.role === 'admin' || session?.user?.role === 'admin_readonly') && (
                        <Link
                          href="/admin/orders"
                          onClick={() => setMobileMenuOpen(false)}
                          className="px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] hover:bg-gray-50 transition-colors"
                        >
                          Store Manager
                        </Link>
                      )}
                    </>
                  )}
                  <hr className="my-1 border-gray-100 mx-3" />
                  <div className="px-5 py-2">
                    <p className="text-xs font-heading font-semibold text-[var(--color-muted)] mb-2 uppercase tracking-wider">Language</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          handleLanguageChange('en');
                          setMobileMenuOpen(false);
                        }}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${locale === 'en' ? 'bg-[var(--color-terracotta)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        EN
                      </button>
                      <button
                        onClick={() => {
                          handleLanguageChange('th');
                          setMobileMenuOpen(false);
                        }}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${locale === 'th' ? 'bg-[var(--color-terracotta)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        TH
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
