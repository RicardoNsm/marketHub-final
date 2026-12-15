import { Inject, Injectable, Logger } from '@nestjs/common'
import { ClientProxy, RpcException } from '@nestjs/microservices'
import { firstValueFrom } from 'rxjs'
import {
  GenerateAffiliateLinkRequest,
  GenerateAffiliateLinkResponse,
  GetConversionsRequest,
  SHOPEE_PATTERNS,
  SHOPEE_SERVICE,
} from './shopee.messages'

export interface ShopeeConversionItem {
  itemPrice?: string | number
  qty?: number
  itemTotalCommission?: string | number
}

export interface ShopeeConversionOrder {
  orderId: string | number
  orderStatus: string
  items?: ShopeeConversionItem[]
}

export interface ShopeeConversion {
  conversionId: string
  totalCommission?: string | number
  utmContent?: string
  orders?: ShopeeConversionOrder[]
}

export interface ShopeeConversionsReport {
  nodes: ShopeeConversion[]
  pageInfo: {
    hasNextPage: false
    scrollId?: string
  }
}

@Injectable()
export class ShopeeService {
  private readonly logger = new Logger(ShopeeService.name)

  constructor(
    @Inject(SHOPEE_SERVICE) private readonly shopeeClient: ClientProxy,
  ) {}

  async generateAffiliateLink(
    productUrl: string,
    trackingId: string,
  ): Promise<GenerateAffiliateLinkResponse> {
    const request: GenerateAffiliateLinkRequest = { productUrl, trackingId }
    return this.send(
      SHOPEE_PATTERNS.GENERATE_AFFILIATE_LINK,
      request,
      'Falha ao gerar o link afiliado da Shopee.',
    )
  }

  async getConversions(
    startDate: Date,
    endDate: Date,
  ): Promise<ShopeeConversionsReport> {
    const request: GetConversionsRequest = {
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    }
    return this.send<ShopeeConversionsReport>(
      SHOPEE_PATTERNS.GET_CONVERSIONS,
      request,
      'Falha ao consultar conversões da Shopee.',
    )
  }

  private async send<T>(
    pattern: string,
    request: object,
    publicMessage: string,
  ): Promise<T> {
    try {
      return await firstValueFrom(this.shopeeClient.send<T>(pattern, request))
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      this.logger.error(`${publicMessage} ${detail}`)
      throw new RpcException(publicMessage)
    }
  }
}
