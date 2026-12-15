const { ClientProxyFactory, Transport } = require('@nestjs/microservices')
const {
  ShopeeService,
} = require('../dist/modules/affiliates/integrations/shopee/shopee.service')

async function main() {
  const client = ClientProxyFactory.create({
    transport: Transport.RMQ,
    options: {
      urls: [
        process.env.RABBITMQ_URL ??
          'amqp://guest:guest@localhost:5672',
      ],
      queue:
        process.env.RABBITMQ_SHOPEE_QUEUE ?? 'shopee_queue',
      queueOptions: { durable: true },
    },
  })

  const service = new ShopeeService(client)

  try {
    await client.connect()
    await service.generateAffiliateLink('', '')
    throw new Error('A comunicação RMQ não retornou o erro esperado.')
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    if (message !== 'Falha ao gerar o link afiliado da Shopee.') {
      throw error
    }
    console.log('Comunicação RMQ com o Shopee Service verificada.')
  } finally {
    client.close()
  }
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
