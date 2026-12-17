import { BadRequestException } from '@nestjs/common'
import { assertValidProductPricing } from './product-pricing.validation'
import { ProductsService } from './products.service'

describe('assertValidProductPricing', () => {
  it('accepts a sale price without an original price', () => {
    expect(() => assertValidProductPricing(199.9)).not.toThrow()
  })

  it.each([10, 20, 50])('accepts prices for a %i%% discount', (discount) => {
    const originalPrice = 200
    const price = originalPrice * (1 - discount / 100)

    expect(() => assertValidProductPricing(price, originalPrice)).not.toThrow()
  })

  it.each([
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ])('rejects an invalid sale price: %s', (price) => {
    expect(() => assertValidProductPricing(price)).toThrow(BadRequestException)
  })

  it.each([
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ])('rejects an invalid original price: %s', (originalPrice) => {
    expect(() => assertValidProductPricing(100, originalPrice)).toThrow(BadRequestException)
  })

  it.each([
    100, 99.99,
  ])('rejects an original price not greater than the sale price: %s', (originalPrice) => {
    expect(() => assertValidProductPricing(100, originalPrice)).toThrow(BadRequestException)
  })
})

describe('ProductsService price persistence', () => {
  const productData = {
    productUrl: 'https://example.com/product',
    name: 'Produto',
    price: 199.9,
    originalPrice: 249.9,
    stock: 5,
    description: 'Descrição',
    categoryId: 'category-id',
  }

  it('persists both prices when creating a product', async () => {
    const prisma = {
      product: {
        create: jest.fn().mockResolvedValue(productData),
      },
      category: {
        findUnique: jest.fn().mockResolvedValue({ id: 'category-id' }),
      },
    }
    const userService = {
      findById: jest.fn().mockResolvedValue({
        stores: [{ id: 'store-id' }],
      }),
    }
    const requestContext = { getUserId: jest.fn().mockReturnValue('user-id') }
    const shopeeService = { generateAffiliateLink: jest.fn() }
    const service = new ProductsService(
      prisma as never,
      requestContext as never,
      userService as never,
      shopeeService as never,
    )

    await service.create(productData)

    expect(prisma.product.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          price: 199.9,
          originalPrice: 249.9,
        }),
      }),
    )
  })

  it('stores a null original price when creating without a discount', async () => {
    const prisma = {
      product: {
        create: jest.fn().mockResolvedValue(productData),
      },
      category: {
        findUnique: jest.fn().mockResolvedValue({ id: 'category-id' }),
      },
    }
    const userService = {
      findById: jest.fn().mockResolvedValue({
        stores: [{ id: 'store-id' }],
      }),
    }
    const service = new ProductsService(
      prisma as never,
      { getUserId: jest.fn().mockReturnValue('user-id') } as never,
      userService as never,
      {} as never,
    )

    await service.create({
      ...productData,
      originalPrice: undefined,
    })

    expect(prisma.product.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          price: 199.9,
          originalPrice: null,
        }),
      }),
    )
  })

  it('persists both prices when updating a product', async () => {
    const prisma = {
      product: {
        update: jest.fn().mockResolvedValue({}),
      },
    }
    const service = new ProductsService(prisma as never, {} as never, {} as never, {} as never)

    await service.update('product-id', {
      ...productData,
      price: 180,
      originalPrice: 225,
    })

    expect(prisma.product.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          price: 180,
          originalPrice: 225,
        }),
      }),
    )
  })

  it('does not erase an original price when an older update omits it', async () => {
    const prisma = {
      product: {
        update: jest.fn().mockResolvedValue({}),
      },
    }
    const service = new ProductsService(prisma as never, {} as never, {} as never, {} as never)

    await service.update('product-id', {
      ...productData,
      originalPrice: undefined,
    })

    expect(prisma.product.update.mock.calls[0][0].data).not.toHaveProperty('originalPrice')
  })
})
