import { Module } from '@nestjs/common'
import { ClientsModule, Transport } from '@nestjs/microservices'
import { SalesModule } from '../../../sales/sales.module'
import { ShopeeConversionSyncService } from './shopee-conversion-sync.service'
import { ShopeeController } from './shopee.controller'
import { SHOPEE_SERVICE } from './shopee.messages'
import { ShopeeService } from './shopee.service'

@Module({
  imports: [
    SalesModule,
    ClientsModule.register([
      {
        name: SHOPEE_SERVICE,
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672'],
          queue: process.env.RABBITMQ_SHOPEE_QUEUE ?? 'shopee_queue',
          queueOptions: { durable: true },
          prefetchCount: 1,
        },
      },
    ]),
  ],
  exports: [ShopeeService],
  providers: [ShopeeService, ShopeeConversionSyncService],
  controllers: [ShopeeController],
})
export class ShopeeModule {}
