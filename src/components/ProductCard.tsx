import React, { memo, useCallback, useMemo, useState } from 'react';
import { Minus, Plus, Check } from 'lucide-react';
import { useCafeCartActions, useProductLineQuantity } from '../context/CafeContext.tsx';
import {
  buildCartLineKey,
  calculateProductUnitPrice,
  formatInr,
  getDisplayProductName,
} from '../shared/orderUtils.ts';
import type { MenuItem, PizzaSize } from '../shared/types.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductCardProps {
  product: MenuItem;
  layout?: 'compact' | 'spacious' | 'featured';
  theme?: 'light' | 'noir';
}

export const ProductCard: React.FC<ProductCardProps> = memo(({
  product,
  layout = 'compact',
  theme = 'light',
}) => {
  const isNoir = theme === 'noir';
  const { addToCart, updateLineQuantity } = useCafeCartActions();
  const [selectedSize, setSelectedSize] = useState<PizzaSize>('Medium');
  const [selectedComboOption, setSelectedComboOption] = useState<string>('');
  const [comboError, setComboError] = useState(false);

  const hasComboChoices = Boolean(
    product.isCombo &&
      product.comboDrinkOptions &&
      product.comboDrinkOptions.length > 0,
  );

  const activeSize = product.isPizza ? selectedSize : undefined;
  const activeComboOption = hasComboChoices
    ? selectedComboOption || undefined
    : undefined;

  const lineKey = useMemo(
    () => buildCartLineKey(product.id, activeSize, activeComboOption),
    [product.id, activeSize, activeComboOption],
  );

  const currentQty = useProductLineQuantity(lineKey);

  const unitPrice = useMemo(
    () => calculateProductUnitPrice(product, activeSize),
    [product, activeSize],
  );

  const displayName = useMemo(
    () => getDisplayProductName(product, activeSize),
    [product, activeSize],
  );

  const handleAdd = useCallback(() => {
    if (!product.available) return;
    if (hasComboChoices && !selectedComboOption) {
      setComboError(true);
      return;
    }
    setComboError(false);
    addToCart(product, {
      selectedSize: activeSize,
      selectedComboOption: activeComboOption,
    });
  }, [product, hasComboChoices, selectedComboOption, addToCart, activeSize, activeComboOption]);

  const cardWidthClass =
    layout === 'spacious'
      ? 'w-[272px] sm:w-[320px] shrink-0'
      : layout === 'featured'
      ? 'w-full'
      : 'w-[205px] sm:w-[235px] shrink-0';

  const imageHeightClass =
    layout === 'spacious'
      ? 'h-40 sm:h-48'
      : layout === 'featured'
      ? 'h-44 sm:h-48'
      : 'h-36 sm:h-40';

  const cardSurfaceClass = isNoir
    ? product.available
      ? 'bg-[#14110E] border-[#C8A45D]/25 md:hover:border-[#C8A45D]/75 md:hover:-translate-y-0.5 md:hover:shadow-[0_14px_30px_-12px_rgba(200,164,93,0.2)]'
      : 'bg-[#14110E] border-[#C8A45D]/15 opacity-70'
    : product.available
    ? 'bg-[#FFFDF9] border-[#D9CBB6]/75 md:hover:border-[#B99559] md:hover:-translate-y-0.5 md:hover:shadow-md'
    : 'bg-[#FFFDF9] border-[#D9CBB6]/50 opacity-75';

  return (
    <article
      className={`group flex flex-col justify-between rounded-xl border md:transition-all md:duration-200 ${cardSurfaceClass} ${cardWidthClass}`}
    >
      {/* Top visual */}
      <div className="p-2 sm:p-2.5 pb-0">
        <div
          className={`relative rounded-lg overflow-hidden ${
            isNoir ? 'border border-[#C8A45D]/20' : ''
          }`}
        >
          <ProductVisual
            productId={product.id}
            productName={layout === 'featured' ? product.name : displayName}
            customImageUrl={product.imageUrl}
            variant={layout === 'featured' ? 'featured' : 'card'}
            className={`w-full ${imageHeightClass}`}
          />
          {!product.available && (
            <div className="absolute inset-0 bg-[#0B0A08]/75 flex items-center justify-center">
              <span className="px-3 py-1 rounded bg-[#0B0A08] border border-[#C8A45D]/35 text-[#E5D2A3] text-xs font-semibold uppercase tracking-[0.12em]">
                Unavailable
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
        <div className="space-y-1.5 sm:space-y-2">
          {product.subGroup && (
            <p
              className={`text-[11px] uppercase tracking-[0.12em] font-medium ${
                isNoir ? 'text-[#C8A45D]' : 'text-[#A99B8A]'
              }`}
            >
              {product.subGroup}
            </p>
          )}

          <h4
            className={`font-sans text-[14px] sm:text-[15px] font-semibold leading-snug line-clamp-2 ${
              isNoir ? 'text-[#F5EFE4]' : 'text-[#171310]'
            }`}
          >
            {layout === 'featured' ? product.name : displayName}
          </h4>

          {/* Pizza Size Selector */}
          {product.isPizza && (
            <div className="pt-1">
              <div
                role="group"
                aria-label={`Select size for ${product.name}`}
                className={`grid grid-cols-2 gap-1 p-1 rounded-md ${
                  isNoir
                    ? 'bg-[#0B0A08] border border-[#C8A45D]/20'
                    : 'bg-[#EEE4D3]'
                }`}
              >
                {(['Medium', 'Large'] as const).map((sz) => {
                  const szPrice = calculateProductUnitPrice(product, sz);
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={!product.available}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-2 py-2 sm:py-1.5 min-h-[38px] sm:min-h-0 rounded text-[11px] font-semibold transition-colors whitespace-nowrap tabular-nums active:scale-[0.98] ${
                        active
                          ? isNoir
                            ? 'bg-[#C8A45D] text-[#0B0A08]'
                            : 'bg-[#171310] text-[#E7D4A7]'
                          : isNoir
                          ? 'text-[#BFB4A2] hover:text-[#F5EFE4]'
                          : 'text-[#352419] hover:text-[#171310]'
                      }`}
                    >
                      {sz} · {formatInr(szPrice)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Combo Contents & Required OR Drink Selector */}
          {product.isCombo && product.comboContents && (
            <div className="space-y-2 pt-0.5">
              <ul
                className={`text-xs space-y-1 leading-snug ${
                  isNoir ? 'text-[#CFC4B4]' : 'text-[#452D20]'
                }`}
              >
                {product.comboContents.map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <span
                      className={`mt-0.5 ${isNoir ? 'text-[#C8A45D]' : 'text-[#B99559]'}`}
                      aria-hidden="true"
                    >
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {hasComboChoices && product.comboDrinkOptions && (
                <div
                  className={`pt-1.5 border-t space-y-1.5 ${
                    isNoir ? 'border-[#C8A45D]/20' : 'border-[#D9CBB6]/60'
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-[0.08em] ${
                      comboError
                        ? isNoir
                          ? 'text-[#E5988D]'
                          : 'text-[#9B2C2C]'
                        : isNoir
                        ? 'text-[#E5D2A3]'
                        : 'text-[#352419]'
                    }`}
                  >
                    Select Beverage (Required)
                  </p>
                  <div className="space-y-1">
                    {product.comboDrinkOptions.map((opt) => {
                      const isPicked = selectedComboOption === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={!product.available}
                          onClick={() => {
                            setSelectedComboOption(opt);
                            setComboError(false);
                          }}
                          className={`w-full min-h-[40px] text-left px-2.5 py-2 rounded-md border text-xs transition-colors flex items-center justify-between gap-2 active:scale-[0.99] ${
                            isPicked
                              ? isNoir
                                ? 'border-[#C8A45D] bg-[#241E15] text-[#F5EFE4] font-semibold'
                                : 'border-[#B99559] bg-[#F8F3E9] text-[#171310] font-semibold'
                              : isNoir
                              ? 'border-[#C8A45D]/25 bg-[#1B1712] text-[#CFC4B4] hover:border-[#C8A45D]/60'
                              : 'border-[#D9CBB6] bg-white text-[#452D20] hover:border-[#B99559]/70'
                          }`}
                        >
                          <span className="leading-snug">{opt}</span>
                          {isPicked && (
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isNoir ? 'text-[#C8A45D]' : 'text-[#B99559]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom row: Price left, Add / Quantity control right */}
        <div
          className={`pt-2 border-t flex items-center justify-between gap-2 ${
            isNoir ? 'border-[#C8A45D]/20' : 'border-[#EEE4D3]'
          }`}
        >
          <span
            className={`font-mono text-[15px] font-semibold tabular-nums ${
              isNoir ? 'text-[#C8A45D]' : 'text-[#352419]'
            }`}
          >
            {formatInr(unitPrice)}
          </span>

          {!product.available ? (
            <button
              type="button"
              disabled
              className={`px-3 py-2 min-h-[42px] rounded-md text-xs font-semibold cursor-not-allowed whitespace-nowrap ${
                isNoir
                  ? 'bg-[#1D1914] text-[#9E9382]'
                  : 'bg-[#EEE4D3] text-[#A99B8A]'
              }`}
            >
              Unavailable
            </button>
          ) : currentQty > 0 ? (
            <div
              className={`inline-flex items-center rounded-md border overflow-hidden ${
                isNoir
                  ? 'bg-[#0B0A08] text-[#F5EFE4] border-[#C8A45D]/55'
                  : 'bg-[#171310] text-[#F8F3E9] border-[#D6B779]/50'
              }`}
              aria-label={`Quantity controls for ${displayName}`}
            >
              <button
                type="button"
                onClick={() => updateLineQuantity(lineKey, -1)}
                aria-label={`Decrease quantity of ${displayName}`}
                className={`w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center transition-colors active:opacity-75 ${
                  isNoir
                    ? 'hover:bg-[#241E15] text-[#C8A45D]'
                    : 'hover:bg-[#352419] text-[#E7D4A7]'
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 sm:w-8 text-center text-xs font-mono font-semibold tabular-nums">
                {currentQty}
              </span>
              <button
                type="button"
                onClick={() => updateLineQuantity(lineKey, 1)}
                aria-label={`Increase quantity of ${displayName}`}
                className={`w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center transition-colors active:opacity-75 ${
                  isNoir
                    ? 'hover:bg-[#241E15] text-[#C8A45D]'
                    : 'hover:bg-[#352419] text-[#E7D4A7]'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[42px] sm:min-h-[38px] rounded-md text-xs font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap shrink-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 ${
                isNoir
                  ? 'bg-[#C8A45D] hover:bg-[#D6B779] text-[#0B0A08] focus-visible:ring-[#C8A45D]'
                  : 'bg-[#171310] hover:bg-[#352419] text-[#E7D4A7] border border-[#D6B779]/40 focus-visible:ring-[#B99559]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
});
ProductCard.displayName = 'ProductCard';
