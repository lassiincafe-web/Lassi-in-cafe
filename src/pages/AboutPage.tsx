import React from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { INTERIOR_IMAGE_PATH } from '../data/imageManifest.ts';
import { BUSINESS_INFO } from '../shared/menuData.ts';
import { format24hTo12h } from '../shared/orderUtils.ts';

export const AboutPage: React.FC = () => {
  const { navigate, settings } = useCafe();

  const mapsEmbedUrl =
    'https://maps.google.com/maps?q=Raj+Tower+Complex,+Indira+Gandhi+Road,+Opposite+Anna+Purna+Electronic,+Joythinagar,+Chikkamagaluru,+Karnataka+577101,+India&output=embed';

  return (
    <div>
      {/* Dark Editorial Intro */}
      <section className="bg-[#171310] text-[#F8F3E9] py-16 sm:py-20 border-b border-[#D6B779]/20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D6B779] font-semibold">
                {BUSINESS_INFO.brandHeading}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-tight text-[#F8F3E9] [text-wrap:balance]">
                {BUSINESS_INFO.officialName}
              </h1>
              <p className="text-base sm:text-lg text-[#EEE4D3]/90 leading-relaxed">
                {BUSINESS_INFO.description} Every glass, plate, and sundae is prepared fresh in an
                atmosphere designed for relaxed conversations, family evenings, and memorable
                celebrations.
              </p>
              <div className="flex flex-wrap items-center gap-3 text-sm text-[#E7D4A7] pt-2">
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-[#D6B779] text-[#D6B779]" />
                  <span className="tabular-nums font-semibold">{BUSINESS_INFO.rating} Stars</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{BUSINESS_INFO.reviewCount} Google Reviews</span>
                <span aria-hidden="true">·</span>
                <span>{BUSINESS_INFO.priceRange}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="w-4 h-4 text-[#D6B779]" />
                  <span>{BUSINESS_INFO.additionalInfo}</span>
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#D6B779]/30">
                <img
                  src={INTERIOR_IMAGE_PATH}
                  alt="Lassi n Café Chikmagalur interior dining lounge"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Essential Business Details Grid */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#B99559]">
              <MapPin className="w-4 h-4" />
              <h2 className="font-sans text-xs uppercase tracking-[0.14em] font-semibold">
                Location
              </h2>
            </div>
            <p className="text-sm text-[#171310] leading-relaxed">
              {BUSINESS_INFO.fullAddress}
            </p>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#B99559]">
              <Phone className="w-4 h-4" />
              <h2 className="font-sans text-xs uppercase tracking-[0.14em] font-semibold">
                Contact
              </h2>
            </div>
            <p className="text-lg font-mono font-semibold text-[#171310] tabular-nums">
              {settings.contactPhone}
            </p>
            <a
              href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.08em] transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Now</span>
            </a>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#B99559]">
              <Clock className="w-4 h-4" />
              <h2 className="font-sans text-xs uppercase tracking-[0.14em] font-semibold">
                Opening Hours
              </h2>
            </div>
            <p className="text-base font-semibold text-[#171310] tabular-nums">
              {format24hTo12h(settings.openingTime)}–{format24hTo12h(settings.closingTime)}
            </p>
            <p className="text-sm text-[#452D20]">{BUSINESS_INFO.operatingDays}</p>
          </div>

          <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#B99559]">
              <Star className="w-4 h-4" />
              <h2 className="font-sans text-xs uppercase tracking-[0.14em] font-semibold">
                Guest Recognition
              </h2>
            </div>
            <p className="text-base font-semibold text-[#171310] tabular-nums">
              {BUSINESS_INFO.rating} Stars · {BUSINESS_INFO.reviewCount} Reviews
            </p>
            <p className="text-xs text-[#452D20]">
              {BUSINESS_INFO.additionalInfo} · {BUSINESS_INFO.priceRange}
            </p>
            <a
              href={settings.googleReviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B99559] hover:text-[#171310] transition-colors"
            >
              <span>View Google Reviews</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Visit Us Map & Dark-and-Cream Invitation */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="rounded-2xl overflow-hidden border border-[#D9CBB6] bg-[#171310] text-[#F8F3E9] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.18em] text-[#D6B779] font-semibold">
                Visit Us Today
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8F3E9]">
                Your Table Awaits on Indira Gandhi Road
              </h2>
              <p className="text-sm text-[#EEE4D3]/85 leading-relaxed">
                Whether you are dropping by for a refreshing Mango Lassi, sharing a Jumbo Meal
                with friends in our Family Corner, or celebrating in our Birthday Hall, we welcome
                you every day of the week.
              </p>

              <div className="pt-2 space-y-2 text-sm text-[#EEE4D3]/90">
                <p>{BUSINESS_INFO.fullAddress}</p>
                <p className="tabular-nums">
                  Hours: {format24hTo12h(settings.openingTime)}–{format24hTo12h(settings.closingTime)} ({BUSINESS_INFO.operatingDays})
                </p>
                <p className="tabular-nums">Phone: {settings.contactPhone}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" />
                <span>Get Directions</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md border border-[#D6B779]/50 text-[#F8F3E9] hover:bg-[#241912] text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
              >
                <span>Order Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 min-h-[340px] bg-[#241912]">
            <iframe
              title="Lassi n Café Chikmagalur Verified Location Map"
              src={mapsEmbedUrl}
              className="w-full h-full min-h-[340px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </div>
  );
};
