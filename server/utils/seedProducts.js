import Product from '../models/Product.js'
import sampleProducts from '../../src/data/products.js'

export async function seedSampleProducts() {
  const operations = sampleProducts.map(({ id, ...product }) => ({
    updateOne: {
      filter: { sku: id },
      update: { $setOnInsert: { ...product, sku: id } },
      upsert: true,
    },
  }))
  const result = await Product.bulkWrite(operations, { ordered: false })
  if (result.upsertedCount) console.log(`Seeded ${result.upsertedCount} ShopSphere sample products`)
}
