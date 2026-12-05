import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RotateCcw, Search, ShieldCheck, Truck } from 'lucide-react';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import {
  NEXT_PUBLIC_SUPPORT_PHONE,
  NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY,
  NEXT_PUBLIC_WHATSAPP_NUMBER,
} from '../lib/config';

export default function Footer() {
  const { benchCheckCount, warrantyMonths, returnWindowDays } = CERTIFIED_BENCH_TRUST;

  return (
    <footer className="bg-[#111110] text-[#B0ADA3] border-t border-[#2D2B27] text-sm mt-auto">
      {/* Trust & Guarantees Strip */}
      <div className="border-b border-[#2D2B27] bg-[#1C1B18]/70 py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="flex flex-col items-center p-4 rounded-xl bg-[#1C1B18] border border-[#2D2B27]">
            <div className="w-10 h-10 rounded-lg bg-[#0C2B27] border border-[#1A534C] text-[#14B8A6] flex items-center justify-center mb-2.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-[#FDFCF8] font-bold text-xs sm:text-sm mb-0.5">
              {warrantyMonths}-Month Warranty
            </h4>
            <p className="text-[11px] text-[#9A968A] max-w-[190px]">
              Comprehensive doorstep hardware coverage &amp; claim support
            </p>
          </div>

          <div className="flex flex-col items-center p-4 rounded-xl bg-[#1C1B18] border border-[#2D2B27]">
            <div className="w-10 h-10 rounded-lg bg-[#2A180E] border border-[#663014] text-[#FF6B2B] flex items-center justify-center mb-2.5">
              <Search className="w-5 h-5" />
            </div>
            <h4 className="text-[#FDFCF8] font-bold text-xs sm:text-sm mb-0.5">
              {benchCheckCount}-Point Inspected
            </h4>
            <p className="text-[11px] text-[#9A968A] max-w-[190px]">
              Certified Grade A+ diagnostics, battery &amp; thermal testing
            </p>
          </div>

          <div className="flex flex-col items-center p-4 rounded-xl bg-[#1C1B18] border border-[#2D2B27]">
            <div className="w-10 h-10 rounded-lg bg-[#0C2B27] border border-[#1A534C] text-[#14B8A6] flex items-center justify-center mb-2.5">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h4 className="text-[#FDFCF8] font-bold text-xs sm:text-sm mb-0.5">
              {returnWindowDays}-Day Replacement
            </h4>
            <p className="text-[11px] text-[#9A968A] max-w-[190px]">
              Easy doorstep pickup, replacement &amp; request tracking
            </p>
          </div>

          <div className="flex flex-col items-center p-4 rounded-xl bg-[#1C1B18] border border-[#2D2B27]">
            <div className="w-10 h-10 rounded-lg bg-[#2A180E] border border-[#663014] text-[#FF6B2B] flex items-center justify-center mb-2.5">
              <Truck className="w-5 h-5" />
            </div>
            <h4 className="text-[#FDFCF8] font-bold text-xs sm:text-sm mb-0.5">PAN India Delivery</h4>
            <p className="text-[11px] text-[#9A968A] max-w-[190px]">
              Free insured express delivery with real-time tracking
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center bg-[#FDFCF8] px-3 py-1.5 rounded-lg border border-[#2D2B27] shadow-xs transition-opacity hover:opacity-90"
              aria-label="LaptopMitra Home"
            >
              <Image
                src="/logo.png"
                alt="LaptopMitra"
                width={150}
                height={50}
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs leading-relaxed text-[#9A968A] max-w-sm">
              LaptopMitra is India&apos;s Certified Bench for pre-owned and enterprise refurbished laptops. Every machine passes a {benchCheckCount}-point engineering inspection with genuine OS licenses.
            </p>

            {/* Sourced Brands */}
            <div className="pt-1">
              <span className="font-mono text-[10px] font-bold text-[#9A968A] uppercase tracking-wider block mb-2.5">
                Verified Enterprise Fleets
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {['Lenovo', 'HP', 'DELL'].map((brand) => (
                  <span
                    key={brand}
                    className="px-3 py-1.5 rounded-md bg-[#1C1B18] border border-[#2D2B27] text-[#FDFCF8] font-bold text-xs tracking-wider"
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Col 1: Shop */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Shop Categories
            </h3>
            <ul className="space-y-2.5 text-xs text-[#9A968A]">
              <li>
                <Link href="/products?category=cat-business" className="hover:text-[#FDFCF8] transition-colors">
                  Business Laptops
                </Link>
              </li>
              <li>
                <Link href="/products?category=cat-apple" className="hover:text-[#FDFCF8] transition-colors">
                  Apple MacBooks
                </Link>
              </li>
              <li>
                <Link href="/products?category=cat-gaming" className="hover:text-[#FDFCF8] transition-colors">
                  Gaming Laptops
                </Link>
              </li>
              <li>
                <Link href="/products?category=cat-student" className="hover:text-[#FDFCF8] transition-colors">
                  Student Laptops Under ₹25k
                </Link>
              </li>
              <li>
                <Link href="/products?type=lease" className="hover:text-[#FDFCF8] transition-colors">
                  Corporate Leasing
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Customer Support */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Customer Support
            </h3>
            <ul className="space-y-2.5 text-xs text-[#9A968A]">
              <li>
                <Link href="/help" className="text-[#FF6B2B] hover:text-[#FDFCF8] font-semibold transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/account/orders" className="hover:text-[#FDFCF8] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/account/returns" className="hover:text-[#FDFCF8] transition-colors">
                  Returns &amp; Replacements
                </Link>
              </li>
              <li>
                <Link href="/account/warranty-support" className="hover:text-[#FDFCF8] transition-colors">
                  Warranty Claims
                </Link>
              </li>
              <li>
                <Link href="/buyback-guarantee" className="hover:text-[#FDFCF8] transition-colors">
                  Assured Buyback
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Company & Direct Contact */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Company &amp; Contact
            </h3>
            <ul className="space-y-2.5 text-xs text-[#9A968A]">
              <li>
                <Link href="/about" className="hover:text-[#FDFCF8] transition-colors">
                  About LaptopMitra
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#FDFCF8] transition-colors">
                  {benchCheckCount}-Point Quality Process
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-[#FDFCF8] transition-colors">
                  Enterprise Bulk Quotations
                </Link>
              </li>
              <li>
                <a href={`tel:${NEXT_PUBLIC_SUPPORT_PHONE}`} className="hover:text-[#FDFCF8] transition-colors">
                  Call: {NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${NEXT_PUBLIC_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#14B8A6] hover:text-[#FDFCF8] font-semibold transition-colors"
                >
                  WhatsApp Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-[#2D2B27] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9A968A]">
          <p>
            © {new Date().getFullYear()} LaptopMitra. All rights reserved.{' '}
            <span className="font-mono text-[10px] text-[#B0ADA3] ml-1">
              THE CERTIFIED BENCH • REFURBISHED IN INDIA
            </span>
          </p>
          <div className="flex items-center space-x-6">
            <Link href="/privacy" className="hover:text-[#FDFCF8] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#FDFCF8] transition-colors">
              Terms of Service
            </Link>
            <Link href="/account/warranty-support" className="hover:text-[#FDFCF8] transition-colors">
              Security &amp; Warranty
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
