import React, { useMemo } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  Star,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext.tsx';
import { HERO_IMAGE_PATH, INTERIOR_IMAGE_PATH } from '../data/imageManifest.ts';
import { BUSINESS_INFO, FEATURED_PRODUCT_IDS } from '../shared/menuData.ts';
import { format24hTo12h } from '../shared/orderUtils.ts';
import { ProductCard } from '../components/ProductCard.tsx';
import { PWAInstallButton } from '../components/PWAInstallButton.tsx';

export const HomePage: React.FC = () => {
  const { navigate, categories, products, settings } = useCafe();

  const featuredProducts = useMemo(() => {
    const map = new Map(products.map((p) => [p.id, p]));
    return FEATURED_PRODUCT_IDS.map((id) => map.get(id)).filter(
      (item): item is NonNullable<typeof item> => Boolean(item),
    );
  }, [products]);

  const experienceShowcase = [
    {
      title: 'Refreshing Beverages',
      description:
        'Chilled saffron & mango lassis, cold-pressed seasonal juices, Belgian cold coffee, and layered royal faloodas crafted to order.',
      image: '/src/assets/images/cat_drinking_items_1797855272459.jpg',
      category: 'drinking-items',
    },
    {
      title: 'Delicious Café Food',
      description:
        'Crisp gourmet burgers, flaky paratha rolls, golden fried chicken, French fries, fresh pizzas, and steaming café noodles.',
      image: '/src/assets/images/cat_eating_items_1797855272605.jpg',
      category: 'eating-items',
    },
    {
      title: 'Special Meal Combinations',
      description:
        'Curated platters pairing crispy fried chicken, warm buns, garlic dip, fries, and your choice of signature crush or milkshake.',
      image: '/src/assets/images/cat_meal_combos_1797855272859.jpg',
      category: 'meal-combos',
    },
    {
      title: 'Irresistible Desserts',
      description:
        'Signature Gudbud, Death by Chocolate, Nutella brownie sundaes, and handcrafted pastry and celebration cakes.',
      image: '/src/assets/images/cat_desserts_sweets_1797855272565.jpg',
      category: 'desserts-sweets',
    },
  ];

  const mapsEmbedUrl =
    'https://maps.google.com/maps?q=Raj+Tower+Complex,+Indira+Gandhi+Road,+Opposite+Anna+Purna+Electronic,+Joythinagar,+Chikkamagaluru,+Karnataka+577101,+India&output=embed';

  return (
    <div>
      {/* 6.1 Hero Section */}
      <section className="relative bg-[#171310] text-[#F8F3E9] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE_PATH}
            alt="Lassi n Café Chikmagalur signature saffron lassi, cold coffee, gourmet burger, and chocolate fudge sundae"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#171310]/92 via-[#171310]/72 to-[#171310]/35"
          />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#D6B779] font-medium">
              {BUSINESS_INFO.brandHeading} · CHIKMAGALUR
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-[#F8F3E9] [text-wrap:balance]">
              LASSI N CAFÉ
              <span className="block text-2xl sm:text-3xl lg:text-4xl font-normal text-[#E7D4A7] mt-2">
                A Cozy Destination for Refreshing Drinks, Delicious Food &amp; Irresistible Desserts.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#EEE4D3]/90 leading-relaxed max-w-xl">
              Discover refreshing beverages, delicious café favourites, satisfying meals, and
              irresistible desserts in a welcoming café atmosphere.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[46px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] font-semibold text-xs uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="inline-flex items-center justify-center px-6 py-3.5 min-h-[46px] rounded-md bg-[#241912]/90 text-[#F8F3E9] border border-[#D6B779]/55 hover:bg-[#352419] font-semibold text-xs uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
              >
                Order Now
              </button>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center justify-center px-5 py-3.5 min-h-[46px] rounded-md text-[#E7D4A7] hover:text-[#F8F3E9] underline underline-offset-4 decoration-[#D6B779]/50 font-medium text-xs uppercase tracking-[0.12em] transition-colors whitespace-nowrap"
              >
                Visit Our Café
              </button>
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </section>

      {/* 6.2 Brand Introduction */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#B99559] font-semibold">
              Crafted in the Heart of Chikmagalur
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171310] leading-tight [text-wrap:balance]">
              Warm Hospitality Meets Artisanal Shakes, Café Classics &amp; Desserts
            </h2>
            <p className="text-base text-[#352419] leading-relaxed">
              {BUSINESS_INFO.description} Set inside Raj Tower Complex on Indira Gandhi Road, our
              lounge brings together chilled saffron lassis, Belgian cold coffees, freshly toasted
              burgers and pizzas, complete meal platters, and indulgent ice-cream sundaes under one
              inviting roof.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#452D20] border-t border-[#D9CBB6] pt-4">
              <span className="font-medium">
                {format24hTo12h(settings.openingTime)}–{format24hTo12h(settings.closingTime)}
              </span>
              <span aria-hidden="true" className="text-[#B99559]">
                ·
              </span>
              <span>{BUSINESS_INFO.operatingDays}</span>
              <span aria-hidden="true" className="text-[#B99559]">
                ·
              </span>
              <span>{BUSINESS_INFO.priceRange}</span>
              <span aria-hidden="true" className="text-[#B99559]">
                ·
              </span>
              <span>{BUSINESS_INFO.additionalInfo}</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] rounded-xl overflow-hidden border border-[#D9CBB6]">
              <img
                src={INTERIOR_IMAGE_PATH}
                alt="Lassi n Café Chikmagalur warm walnut and brass lounge interior"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6.3 Featured Category Experience */}
      <section className="bg-[#EEE4D3]/65 border-y border-[#D9CBB6]/70">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-[#B99559] font-semibold">
                Curated Menu Chapters
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171310]">
                Four Distinct Culinary Experiences
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#352419] hover:text-[#B99559] transition-colors whitespace-nowrap"
            >
              <span>Browse Full Menu</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group flex flex-col justify-between rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] overflow-hidden hover:border-[#B99559] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#EEE4D3]">
                    <img
                      src={cat.imageUrl}
                      alt={`${cat.displayName} — Lassi n Café Chikmagalur`}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover md:transition-transform md:duration-500 md:group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#B99559] font-semibold">
                      Chapter {cat.code}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#171310]">
                      {cat.displayName}
                    </h3>
                    <p className="text-sm text-[#452D20] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => navigate(`/menu?category=${cat.id}`)}
                    className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                  >
                    <span>Explore Category</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.4 Featured Menu Items (strictly from authoritative menu database) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[#B99559] font-semibold">
              House Favourites
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171310]">
              Signature Selections From Our Menu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md border border-[#171310] text-[#171310] hover:bg-[#171310] hover:text-[#F8F3E9] text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap"
          >
            <span>View All {products.length} Items</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {featuredProducts.slice(0, 5).map((item) => (
            <ProductCard key={item.id} product={item} layout="featured" />
          ))}
        </div>
      </section>

      {/* 6.5 Customer Experience Section */}
      <section className="bg-[#171310] text-[#F8F3E9] py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <p className="text-xs uppercase tracking-[0.18em] text-[#D6B779] font-semibold">
              The Lassi n Café Experience
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F8F3E9]">
              Crafted for Every Craving &amp; Gathering
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {experienceShowcase.map((card) => (
              <div
                key={card.title}
                className="rounded-xl bg-[#241912] border border-[#D6B779]/20 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="font-display text-2xl text-[#E7D4A7] font-semibold">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#EEE4D3]/80 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => navigate(`/menu?category=${card.category}`)}
                    className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.12em] font-semibold text-[#D6B779] hover:text-[#E7D4A7] transition-colors"
                  >
                    <span>Explore Selection</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6.6 Google Rating & 6.7 Location Preview */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
        {/* Google Rating Strip */}
        <div className="rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#B99559]">
              <Star className="w-5 h-5 fill-[#D6B779] text-[#D6B779]" />
              <span className="text-xs uppercase tracking-[0.16em] font-semibold">
                Verified Business Profile Rating
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <p className="font-display text-3xl sm:text-4xl font-semibold text-[#171310] tabular-nums">
                {BUSINESS_INFO.rating}/5 Google Rating
              </p>
              <span className="text-base text-[#452D20] tabular-nums">
                {BUSINESS_INFO.reviewCount} Google Reviews
              </span>
            </div>
            <p className="text-xs text-[#A99B8A]">
              Supplied business profile rating and review count for {BUSINESS_INFO.officialName}.
            </p>
          </div>

          <a
            href={settings.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Google Reviews</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Location Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-xl bg-[#FFFDF9] border border-[#D9CBB6] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs uppercase tracking-[0.16em] text-[#B99559] font-semibold">
                Visit Lassi n Café Chikmagalur
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#171310]">
                Raj Tower Complex, Joythinagar
              </h2>

              <div className="space-y-3 text-sm text-[#352419]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B99559] shrink-0 mt-1" />
                  <p className="leading-relaxed">{BUSINESS_INFO.fullAddress}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#B99559] shrink-0" />
                  <span className="tabular-nums font-medium">{settings.contactPhone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#B99559] shrink-0" />
                  <span>
                    {format24hTo12h(settings.openingTime)}–{format24hTo12h(settings.closingTime)} · {BUSINESS_INFO.operatingDays}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={`tel:${settings.contactPhone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md bg-[#171310] text-[#E7D4A7] hover:bg-[#352419] text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </a>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md border border-[#B99559] text-[#352419] hover:bg-[#EEE4D3] text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </a>
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-md bg-[#D6B779] text-[#171310] hover:bg-[#E7D4A7] text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
              >
                <span>Explore Menu</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#D9CBB6] min-h-[320px] bg-[#EEE4D3]">
            <iframe
              title="Lassi n Café Chikmagalur Google Maps Location"
              src={mapsEmbedUrl}
              className="w-full h-full min-h-[320px] border-0"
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
