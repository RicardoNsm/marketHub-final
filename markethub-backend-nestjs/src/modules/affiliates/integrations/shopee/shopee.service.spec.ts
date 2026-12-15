import { Test, TestingModule } from '@nestjs/testing'
import { of } from 'rxjs'
import { SHOPEE_PATTERNS, SHOPEE_SERVICE } from './shopee.messages'
import { ShopeeService } from './shopee.service'

describe('ShopeeService', () => {
  let service: ShopeeService;
  let client: { send: jest.Mock }

  beforeEach(async () => {
    client = { send: jest.fn() }
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ShopeeService,
        { provide: SHOPEE_SERVICE, useValue: client },
      ],
    }).compile();

    service = module.get<ShopeeService>(ShopeeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('publishes affiliate link generation requests', async () => {
    client.send.mockReturnValue(
      of({ affiliateUrl: 'https://example.test/link', trackingId: 'mh123' }),
    )

    await expect(
      service.generateAffiliateLink('https://shopee.com.br/item', 'mh123'),
    ).resolves.toEqual({
      affiliateUrl: 'https://example.test/link',
      trackingId: 'mh123',
    })
    expect(client.send).toHaveBeenCalledWith(
      SHOPEE_PATTERNS.GENERATE_AFFILIATE_LINK,
      {
        productUrl: 'https://shopee.com.br/item',
        trackingId: 'mh123',
      },
    )
  });

  it('publishes conversion requests with ISO dates', async () => {
    client.send.mockReturnValue(
      of({ nodes: [], pageInfo: { hasNextPage: false } }),
    )
    const startDate = new Date('2026-01-01T00:00:00.000Z')
    const endDate = new Date('2026-01-02T00:00:00.000Z')

    await service.getConversions(startDate, endDate)

    expect(client.send).toHaveBeenCalledWith(SHOPEE_PATTERNS.GET_CONVERSIONS, {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    })
  });
});
