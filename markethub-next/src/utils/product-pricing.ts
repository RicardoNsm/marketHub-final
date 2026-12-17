export type MonetaryValue = number | string | null | undefined;

export type ProductPricing = {
  salePrice: number | null;
  originalPrice: number | null;
  discountPercent: number | null;
};

function parsePrice(value: MonetaryValue): number | null {
  if (value === null || value === undefined || value === "") return null;

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getProductPricing(
  price: MonetaryValue,
  originalPrice?: MonetaryValue,
): ProductPricing {
  const salePrice = parsePrice(price);
  const parsedOriginalPrice = parsePrice(originalPrice);
  const hasDiscount =
    salePrice !== null &&
    salePrice > 0 &&
    parsedOriginalPrice !== null &&
    parsedOriginalPrice > salePrice;

  return {
    salePrice,
    originalPrice: hasDiscount ? parsedOriginalPrice : null,
    discountPercent: hasDiscount
      ? Math.round(
          ((parsedOriginalPrice - salePrice) / parsedOriginalPrice) * 100,
        )
      : null,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}
