import React from 'react';
import Link from 'next/link';
import { CERTIFIED_BENCH_TRUST } from '@laptopmitra/types';
import {
  NEXT_PUBLIC_SUPPORT_PHONE,
  NEXT_PUBLIC_SUPPORT_PHONE_DISPLAY,
  NEXT_PUBLIC_WHATSAPP_NUMBER,
} from '../lib/config';

const MONOGRAM_SCREEN_SHELL =
  'M 40,0 H 244 A 16,16 0 0,1 260,16 V 154 A 12,12 0 0,1 248,166 H 36 A 12,12 0 0,1 24,154 V 16 A 16,16 0 0,1 40,0 Z M 48,14 H 236 A 8,8 0 0,1 244,22 V 146 A 8,8 0 0,1 236,154 H 48 A 8,8 0 0,1 40,146 V 22 A 8,8 0 0,1 48,14 Z';
const MONOGRAM_L = 'M 62,38 H 82 V 116 H 144 V 136 H 62 Z';
const MONOGRAM_M =
  'M 148,44 H 168 L 191,98 L 214,44 H 234 V 136 H 216 V 76 L 198,118 H 184 L 166,76 V 136 H 148 Z';
const MONOGRAM_BASE =
  'M 2,172 H 118 V 177 H 164 V 172 H 280 L 268,191 A 8,8 0 0,1 260,195 H 22 A 8,8 0 0,1 14,191 Z';
const WORDMARK_D =
  'M 299.5,9.0 L 313.0,8.5 L 314.5,10.0 L 315.5,61.0 L 319.0,64.5 L 323.0,65.5 L 365.0,65.5 L 366.5,67.0 L 366.0,79.5 L 316.0,79.5 L 308.0,76.5 L 301.5,70.0 L 298.5,61.0 L 299.5,9.0 Z M 533.5,9.0 L 546.0,8.5 L 549.0,24.5 L 564.0,24.5 L 565.5,26.0 L 565.5,35.0 L 564.0,36.5 L 547.5,37.0 L 548.5,65.0 L 554.0,68.5 L 564.0,67.5 L 565.5,69.0 L 565.0,79.5 L 545.0,79.5 L 540.0,77.5 L 533.5,69.0 L 532.5,37.0 L 523.0,36.5 L 521.5,35.0 L 521.5,26.0 L 523.0,24.5 L 532.5,24.0 L 533.5,9.0 Z M 376.5,25.0 L 421.0,24.5 L 430.0,28.5 L 435.5,35.0 L 437.5,44.0 L 436.5,77.0 L 433.0,79.5 L 425.0,80.5 L 388.0,80.5 L 377.0,77.5 L 372.5,70.0 L 372.5,58.0 L 378.0,49.5 L 388.0,46.5 L 422.0,46.5 L 422.5,42.0 L 417.0,36.5 L 377.0,36.5 L 375.5,35.0 L 376.5,25.0 Z M 463.5,25.0 L 500.0,24.5 L 509.0,28.5 L 515.5,38.0 L 516.5,63.0 L 512.5,73.0 L 505.0,78.5 L 493.0,80.5 L 463.0,79.5 L 462.5,100.0 L 461.0,101.5 L 449.0,101.5 L 447.5,100.0 L 447.5,41.0 L 450.5,33.0 L 455.0,28.5 L 463.5,25.0 Z M 588.5,25.0 L 622.0,24.5 L 631.0,28.5 L 634.5,32.0 L 638.5,45.0 L 638.5,60.0 L 635.5,71.0 L 629.0,77.5 L 616.0,80.5 L 595.0,80.5 L 584.0,78.5 L 575.5,72.0 L 572.5,66.0 L 572.5,39.0 L 578.0,29.5 L 588.5,25.0 Z M 664.5,25.0 L 700.0,24.5 L 709.0,28.5 L 714.5,34.0 L 716.5,39.0 L 716.5,67.0 L 708.0,77.5 L 702.0,79.5 L 664.0,79.5 L 663.5,100.0 L 662.0,101.5 L 649.0,101.5 L 648.5,40.0 L 654.0,29.5 L 664.5,25.0 Z M 469.0,36.5 L 465.0,38.5 L 462.5,43.0 L 463.0,67.5 L 495.0,67.5 L 500.5,63.0 L 501.5,43.0 L 499.0,38.5 L 495.0,36.5 L 469.0,36.5 Z M 594.0,36.5 L 587.5,42.0 L 588.5,64.0 L 592.0,67.5 L 618.0,67.5 L 621.0,65.5 L 623.5,61.0 L 623.5,44.0 L 621.5,39.0 L 617.0,36.5 L 594.0,36.5 Z M 670.0,36.5 L 663.5,42.0 L 664.0,67.5 L 696.0,67.5 L 700.5,65.0 L 702.5,59.0 L 702.5,47.0 L 700.0,38.5 L 696.0,36.5 L 670.0,36.5 Z M 393.0,55.5 L 387.5,59.0 L 387.5,67.0 L 389.0,68.5 L 421.0,68.5 L 422.5,67.0 L 422.5,57.0 L 421.0,55.5 L 393.0,55.5 Z M 416.5,110.0 L 430.0,109.5 L 430.5,123.0 L 417.0,123.5 L 415.5,122.0 L 416.5,110.0 Z M 309.5,114.0 L 323.0,114.5 L 327.5,118.0 L 351.0,172.5 L 373.5,120.0 L 378.0,115.5 L 384.0,113.5 L 393.0,113.5 L 401.0,116.5 L 403.5,121.0 L 403.5,185.0 L 402.0,186.5 L 388.5,186.0 L 388.5,131.0 L 387.0,128.5 L 364.5,181.0 L 357.0,186.5 L 345.0,186.5 L 340.5,184.0 L 315.0,128.5 L 313.5,132.0 L 314.5,185.0 L 313.0,186.5 L 300.0,186.5 L 298.5,185.0 L 298.5,121.0 L 303.0,115.5 L 309.5,114.0 Z M 451.5,115.0 L 462.0,114.5 L 464.5,116.0 L 465.0,130.5 L 481.5,131.0 L 481.0,142.5 L 464.5,143.0 L 464.5,169.0 L 470.0,174.5 L 481.0,174.5 L 482.5,176.0 L 482.5,185.0 L 481.0,186.5 L 460.0,185.5 L 456.0,183.5 L 450.5,176.0 L 449.5,143.0 L 440.0,142.5 L 438.5,141.0 L 438.5,132.0 L 440.0,130.5 L 449.5,130.0 L 449.5,116.0 L 451.5,115.0 Z M 416.5,131.0 L 430.0,130.5 L 431.5,133.0 L 431.5,183.0 L 430.0,186.5 L 417.0,186.5 L 415.5,185.0 L 416.5,131.0 Z M 505.5,131.0 L 537.0,130.5 L 537.5,142.0 L 515.0,142.5 L 509.0,144.5 L 504.5,153.0 L 504.5,186.0 L 491.0,186.5 L 489.5,185.0 L 490.5,143.0 L 498.0,133.5 L 505.5,131.0 Z M 545.5,131.0 L 590.0,130.5 L 599.0,133.5 L 604.5,139.0 L 606.5,144.0 L 606.5,183.0 L 602.0,186.5 L 554.0,186.5 L 549.0,184.5 L 543.5,179.0 L 541.5,173.0 L 541.5,166.0 L 547.0,156.5 L 554.0,153.5 L 592.0,153.5 L 592.5,149.0 L 588.0,143.5 L 585.0,142.5 L 547.0,142.5 L 545.5,141.0 L 545.5,131.0 Z M 561.0,162.5 L 557.5,165.0 L 557.5,173.0 L 559.0,174.5 L 591.0,174.5 L 592.5,173.0 L 592.0,162.5 L 561.0,162.5 Z';

export default function Footer() {
  const { benchCheckCount, warrantyMonths, returnWindowDays } = CERTIFIED_BENCH_TRUST;

  return (
    <footer className="bg-[#111110] text-[#B0ADA3] border-t border-[#2D2B27] text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center transition-opacity hover:opacity-90"
              aria-label="LaptopMitra Home"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 719 197"
                className="h-9 w-auto"
                role="img"
                aria-label="LaptopMitra"
              >
                <g fill="#14B8A6">
                  <path fillRule="evenodd" d={MONOGRAM_SCREEN_SHELL} />
                  <path d={MONOGRAM_L} />
                  <path d={MONOGRAM_M} />
                  <path d={MONOGRAM_BASE} />
                </g>
                <g fill="#FDFCF8" fillRule="evenodd">
                  <path d={WORDMARK_D} />
                </g>
              </svg>
            </Link>

            <p className="text-xs leading-relaxed text-[#9A968A] max-w-sm">
              India&apos;s Certified Bench for pre-owned and enterprise refurbished laptops. Every machine passes a {benchCheckCount}-point inspection with a {warrantyMonths}-month doorstep warranty and {returnWindowDays}-day replacement.
            </p>

            {/* Verified Fleet Brands */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {['Lenovo', 'HP', 'DELL'].map((brand) => (
                <span
                  key={brand}
                  className="px-2.5 py-1 rounded-md bg-[#1C1B18] border border-[#2D2B27] text-[#FDFCF8] font-mono font-bold text-[11px] tracking-wider"
                >
                  {brand}
                </span>
              ))}
            </div>
          </div>

          {/* Col 1: Shop */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Shop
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

          {/* Col 2: Support */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Support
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
                  {returnWindowDays}-Day Returns &amp; Replacements
                </Link>
              </li>
              <li>
                <Link href="/account/warranty-support" className="hover:text-[#FDFCF8] transition-colors">
                  {warrantyMonths}-Month Warranty
                </Link>
              </li>
              <li>
                <Link href="/buyback-guarantee" className="hover:text-[#FDFCF8] transition-colors">
                  Assured Buyback
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div className="space-y-3">
            <h3 className="font-mono text-[#FDFCF8] font-bold tracking-wider uppercase text-xs">
              Company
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
                  Enterprise Bulk Quotes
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
        <div className="mt-10 pt-5 border-t border-[#2D2B27] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9A968A]">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>© {new Date().getFullYear()} LaptopMitra. All rights reserved.</span>
            <span className="font-mono text-[10px] text-[#B0ADA3]">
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
