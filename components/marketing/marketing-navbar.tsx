'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { SignInButton, SignUpButton, SignedIn, SignedOut, UserButton } from '@clerk/nextjs';
import { ArrowRight, Menu, X, Sparkles } from 'lucide-react';

export function MarketingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Product', href: '#product' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'UCIE Engine', href: '#ucie' },
    { name: 'Intelligence', href: '#intelligence' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'FAQ', href: '#faq' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-surface-border shadow-subtle py-3'
          : 'bg-white border-surface-border py-4'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-btn bg-navy flex items-center justify-center text-mint font-bold shadow-subtle group-hover:bg-navy-light transition-colors">
            <Sparkles className="w-4 h-4 text-mint" />
          </div>
          <span className="font-display font-semibold text-lg text-navy tracking-tight">
            SkillMint
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xs font-medium text-navy-muted hover:text-primary-blue transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Auth CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          <SignedOut>
            <SignInButton mode="modal">
              <button className="text-xs font-medium text-navy hover:text-primary-blue transition-colors px-3 py-2">
                Log in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="text-xs font-medium text-white bg-primary-blue hover:bg-primary-blue-dark transition-colors px-4 py-2 rounded-btn shadow-subtle flex items-center gap-1.5">
                Get Started Free <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="text-xs font-medium text-navy hover:text-primary-blue transition-colors px-3 py-2 mr-1"
            >
              Go to Dashboard
            </Link>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-navy p-1.5 hover:bg-surface-bg rounded-btn transition-colors"
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-surface-border px-6 py-4 space-y-3">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-navy hover:text-primary-blue py-1.5"
            >
              {link.name}
            </a>
          ))}
          <div className="pt-3 border-t border-surface-border flex flex-col gap-2">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="w-full text-center text-xs font-medium text-navy py-2 border border-surface-border rounded-btn">
                  Log in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="w-full text-center text-xs font-medium text-white bg-primary-blue py-2 rounded-btn">
                  Get Started Free
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center text-xs font-medium text-white bg-primary-blue py-2 rounded-btn"
              >
                Go to Dashboard
              </Link>
            </SignedIn>
          </div>
        </div>
      )}
    </header>
  );
}
