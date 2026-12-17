import {
  formatCurrency,
  getProductPricing,
  type MonetaryValue,
} from "@/utils/product-pricing";

type ProductPriceProps = {
  price: MonetaryValue;
  originalPrice?: MonetaryValue;
  className?: string;
  priceClassName?: string;
  originalPriceClassName?: string;
  discountClassName?: string;
  suffix?: string;
};

export default function ProductPrice({
  price,
  originalPrice,
  className = "flex flex-wrap items-baseline gap-2",
  priceClassName = "font-bold",
  originalPriceClassName = "text-sm text-gray-500 line-through",
  discountClassName = "rounded-full bg-[#FFE5E8] px-2 py-1 text-xs font-bold text-[#F04455]",
  suffix,
}: ProductPriceProps) {
  const pricing = getProductPricing(price, originalPrice);

  if (pricing.salePrice === null) return null;

  return (
    <div className={className}>
      <span className={priceClassName}>
        {formatCurrency(pricing.salePrice)}
        {suffix ? ` ${suffix}` : ""}
      </span>
      {pricing.originalPrice !== null && (
        <>
          <span className={originalPriceClassName}>
            {formatCurrency(pricing.originalPrice)}
          </span>
          <span className={discountClassName}>
            -{pricing.discountPercent}%
          </span>
        </>
      )}
    </div>
  );
}
