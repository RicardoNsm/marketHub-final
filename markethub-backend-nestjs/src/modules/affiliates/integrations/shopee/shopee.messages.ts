export const SHOPEE_SERVICE = 'SHOPEE_SERVICE'

export const SHOPEE_PATTERNS = {
  GENERATE_AFFILIATE_LINK: 'shopee.generate-affiliate-link',
  GET_CONVERSIONS: 'shopee.get-conversions',
} as const

export interface GenerateAffiliateLinkRequest {
  productUrl: string
  trackingId: string
}

export interface GenerateAffiliateLinkResponse {
  affiliateUrl: string
  trackingId: string
}

export interface GetConversionsRequest {
  startDate: string
  endDate: string
}
