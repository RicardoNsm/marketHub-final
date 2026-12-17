import { BadRequestException } from '@nestjs/common'

export function assertValidProductPricing(price: number, originalPrice?: number | null): void {
  if (!Number.isFinite(price) || price <= 0) {
    throw new BadRequestException('O preço de venda deve ser maior que zero.')
  }

  if (originalPrice === undefined || originalPrice === null) {
    return
  }

  if (!Number.isFinite(originalPrice) || originalPrice <= 0) {
    throw new BadRequestException('O preço original deve ser maior que zero.')
  }

  if (originalPrice <= price) {
    throw new BadRequestException('O preço original deve ser maior que o preço de venda.')
  }
}
