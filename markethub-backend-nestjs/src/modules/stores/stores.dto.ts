import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator'

export class StoresRequestDTO {
  @ApiProperty({ description: 'store name' })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(50)
  name!: string

  @ApiProperty({ description: 'store description' })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(500)
  description!: string

  @ApiProperty({ description: 'store logo URL', required: false })
  @IsString()
  @IsOptional()
  logo?: string

  @ApiProperty({ description: 'store banner URL', required: false })
  @IsString()
  @IsOptional()
  banner?: string
}

export class StoresListItemDTO {
  @ApiProperty() id!: string
  @ApiProperty() userId!: string
  @ApiProperty() name!: string
  @ApiProperty() description!: string
  @ApiProperty({ required: false }) logo?: string
  @ApiProperty({ required: false }) banner?: string
  @ApiProperty({ format: 'date-time' }) createdAT!: string
  @ApiProperty({ format: 'date-time' }) updatedAT!: string
}

export class UpdateStoresDTO {
  @ApiProperty({ description: 'store name' })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(50)
  name!: string

  @ApiProperty({ description: 'store description' })
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/)
  @MaxLength(500)
  description!: string

  @ApiProperty({ description: 'store logo URL', required: false })
  @IsString()
  @IsOptional()
  logo?: string

  @ApiProperty({ description: 'store banner URL', required: false })
  @IsString()
  @IsOptional()
  banner?: string
}
