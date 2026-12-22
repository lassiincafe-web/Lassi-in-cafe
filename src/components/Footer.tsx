import React from 'react';
import { ExternalLink, MapPin, Phone, Clock } from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { BUSINESS_INFO } from '../shared/menuData.ts';
import { format24hTo12h } from '../shared/orderUtils.ts';

export const Footer: React.FC = () => {
  const { navigate, settings } = useCafe();

  return (
    <footer className="bg-[#171310] text-[#EEE4D3] border-t border-[#D6B779]/20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Brand Identity */}
          <div className="md:col-span-5 space-y-4">
            <p className="text-xs uppercase tracking-[0.18em] text-[#D6B779] font-medium">
              {BUSINESS_INFO.brandHeading}
            </p>
            <h2 className="font-display text-3xl text-[#F8F3E9] font-semibold">
              {BUSINESS_INFO.officialName}
            </h2>
            <p className="text-sm leading-relaxed text-[#A99B8A] max-w-md">
              {BUSINESS_INFO.description}
            </p>
            <p className="text-xs text-[#D6B779]/90 tracking-wide">
              {BUSINESS_INFO.additionalInfo} · Price Range {BUSINESS_INFO.priceRange}
            </p>
          </div>

          {/* Primary Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#D6B779] font-semibold font-sans">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/');
                  }}
                  className="text-[#EEE4D3]/85 hover:text-[#D6B779] transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/menu"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/menu');
                  }}
                  className="text-[#EEE4D3]/85 hover:text-[#D6B779] transition-colors"
                >
                  Menu &amp; Order
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/about');
                  }}
                  className="text-[#EEE4D3]/85 hover:text-[#D6B779] transition-colors"
                >
                  About Us &amp; Visit Us
                </a>
              </li>
              <li>
                <a
                  href={settings.googleReviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#EEE4D3]/85 hover:text-[#D6B779] transition-colors"
                >
                  <span>Google Reviews ({BUSINESS_INFO.rating}/5 · {BUSINESS_INFO.reviewCount})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            </ul>
          </div>

          {/* Visit & Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#D6B779] font-semibold font-sans">
              Visit &amp; Contact
            </h3>
            <div className="space-y-3 text-sm text-[#EEE4D3]/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D6B779] shrink-0 mt-0.5" />
                <p className="leading-relaxed">{BUSINESS_INFO.fullAddress}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D6B779] shrink-0" />
                <a
                  href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                  className="hover:text-[#D6B779] transition-colors tabular-nums"
                >
                  {settings.contactPhone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D6B779] shrink-0" />
                <span>
                  {format24hTo12h(settings.openingTime)}–{format24hTo12h(settings.closingTime)} · {BUSINESS_INFO.operatingDays}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#D6B779]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A99B8A]">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.officialName}. All rights reserved.</p>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              navigate('/admin');
            }}
            className="text-[#A99B8A] hover:text-[#D6B779] transition-colors"
          >
            Management Portal
          </a>
        </div>
      </div>
    </footer>
  );
};
