
import { FaHeart, FaTrash } from "react-icons/fa";
import type { FavoriteProduct } from "@/utils/favorites-storage";
import AddToCartButton from "@/features/product/components/AddToCartButton";
import ProductPrice from "@/components/shared/ProductPrice";
import { formatCurrency } from "@/utils/product-pricing";

type FavoriteCardProduct = Omit<FavoriteProduct, "id"> & {
  id: string;
};

interface CardFavoritoProps {
  product: FavoriteCardProduct;
  onRemove: (id: string) => void;
}

export default function CardFavorito({
  product,
  onRemove,
}: CardFavoritoProps) {
  return (
    <div className="w-[220px] bg-white rounded-2xl shadow-lg p-3">
      <div className="relative bg-[#E0E0E0] rounded-xl h-[180px] flex items-center justify-center overflow-hidden">
        <img
          src={product.image}
          alt={product.name || "Produto"}
          className="h-[140px] object-contain hover:scale-105 transition"
        />

        <div className="absolute top-2 right-2 flex flex-col gap-2">
          <button
            type="button"
            className="h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:scale-105 transition"
            aria-label="Favorito"
          >
            <FaHeart className="text-red-500 text-base" />
          </button>

          <button
            type="button"
            onClick={() => onRemove(product.id)}
            className="h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm hover:scale-105 transition"
            aria-label="Remover favorito"
          >
            <FaTrash className="text-gray-500 text-base" />
          </button>
        </div>
      </div>

      <h3 className="text-sm font-medium text-[#1A1C27] mt-3">
        {product.name}
      </h3>

      <ProductPrice
        price={product.price}
        originalPrice={product.originalPrice}
        className="my-1 flex flex-wrap items-baseline gap-2"
        priceClassName="text-sm font-bold text-[#1A1C27]"
        originalPriceClassName="text-xs text-gray-500 line-through"
        discountClassName="rounded-full bg-[#FFE5E8] px-2 py-1 text-[10px] font-bold text-[#F04455]"
        suffix="no Pix"
      />

      <p className="text-xs text-gray-600">
        ou 2x de {formatCurrency(product.price / 2)}
      </p>

      <AddToCartButton
        productId={product.id}
        className="mt-3 w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white text-sm font-semibold py-2 rounded-lg hover:opacity-90 transition"
        label="Adicionar ao Carrinho"
      />
    </div>
  );
}
