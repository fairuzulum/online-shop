#!/usr/bin/env node
/**
 * Seed demo catalog + a public customer account through the REST API.
 *
 * Usage:
 *   API_URL=http://localhost:8080 ADMIN_EMAIL=admin@shop.com ADMIN_PASSWORD=... \
 *     node scripts/seed-demo.mjs
 *
 * Safe to rerun: categories/products are matched by name and skipped when present.
 */

const API_URL = (process.env.API_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@shop.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'admin123'
const DEMO_EMAIL = process.env.DEMO_EMAIL ?? 'demo@loka.id'
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? 'Demo1234!'
const DEMO_NAME = 'Demo Loka'

const image = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=80`

const CATEGORIES = ['Elektronik', 'Fashion', 'Aksesoris', 'Rumah Tangga']

const PRODUCTS = [
  {
    name: 'Headphone Nimbus Over-Ear',
    description:
      'Headphone over-ear dengan bantalan lembut dan suara seimbang untuk kerja seharian.',
    price: 749000,
    stock: 12,
    category: 'Elektronik',
    imageUrl: image('1505740420928-5e560c06d30e'),
  },
  {
    name: 'Speaker Kotak Mini',
    description:
      'Speaker portabel dengan bass hangat, pas untuk meja kerja atau dibawa bepergian.',
    price: 429000,
    stock: 18,
    category: 'Elektronik',
    imageUrl: image('1608043152269-423dbba4e7e1'),
  },
  {
    name: 'Keyboard Mekanik 65%',
    description:
      'Keyboard mekanik ringkas dengan layout 65% dan casing abu-abu matte.',
    price: 659000,
    stock: 9,
    category: 'Elektronik',
    imageUrl: image('1587829741301-dc798b83add3'),
  },
  {
    name: 'Kamera Instan Loka',
    description:
      'Kamera instan praktis untuk mengabadikan momen kecil tanpa perlu edit.',
    price: 1299000,
    stock: 5,
    category: 'Elektronik',
    imageUrl: image('1516035069371-29a1b244cc32'),
  },
  {
    name: 'Kaus Katun Harian',
    description:
      'Kaus katun combed 24s dengan potongan santai dan warna netral.',
    price: 149000,
    stock: 30,
    category: 'Fashion',
    imageUrl: image('1521572163474-6864f9cf17ab'),
  },
  {
    name: 'Jaket Kanvas Pagi',
    description:
      'Jaket kanvas tebal dengan kantong utilitas, cocok untuk aktivitas harian.',
    price: 389000,
    stock: 14,
    category: 'Fashion',
    imageUrl: image('1551028719-00167b16eac5'),
  },
  {
    name: 'Totebag Kanvas Rapat',
    description:
      'Totebag kanvas dengan jahitan ganda dan ukuran pas untuk laptop 14 inci.',
    price: 129000,
    stock: 22,
    category: 'Aksesoris',
    imageUrl: image('1590874103328-eac38a683ce7'),
  },
  {
    name: 'Jam Tangan Minimalis',
    description:
      'Jam tangan analog dengan dial bersih dan tali kulit sintetis.',
    price: 459000,
    stock: 8,
    category: 'Aksesoris',
    imageUrl: image('1523275335684-37898b6baf30'),
  },
  {
    name: 'Kacamata Sunlit',
    description:
      'Kacamata hitam dengan bingkai ramah wajah dan lensa UV400.',
    price: 279000,
    stock: 15,
    category: 'Aksesoris',
    imageUrl: image('1572635196237-14b3f281503f'),
  },
  {
    name: 'Tas Ransel Komuter',
    description:
      'Ransel komuter dengan kompartemen laptop dan saku samping fungsional.',
    price: 349000,
    stock: 13,
    category: 'Aksesoris',
    imageUrl: image('1553062407-98eeb64c6a62'),
  },
  {
    name: 'Mug Keramik 350ml',
    description:
      'Mug keramik glasir matte yang nyaman digenggam untuk kopi pagi.',
    price: 89000,
    stock: 40,
    category: 'Rumah Tangga',
    imageUrl: image('1514228742587-6b1558fcca3d'),
  },
  {
    name: 'Lampu Meja Hangat',
    description:
      'Lampu meja dengan cahaya kuning hangat dan bodi minimalis.',
    price: 239000,
    stock: 11,
    category: 'Rumah Tangga',
    imageUrl: image('1507473885765-e6ed057f782c'),
  },
]

async function call(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error(`Tidak bisa terhubung ke ${API_URL}`)
  }

  const text = await response.text()
  let payload = null
  try {
    payload = text ? JSON.parse(text) : null
  } catch {
    // Non-JSON response, e.g. Spring Security default error.
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(payload?.message ?? `HTTP ${response.status} untuk ${method} ${path}`)
    error.status = response.status
    throw error
  }
  return payload.data
}

async function main() {
  console.log(`API: ${API_URL}`)

  const admin = await call('/api/auth/login', {
    method: 'POST',
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  })
  console.log(`Login admin OK: ${admin.email}`)

  const existingCategories = await call('/api/categories')
  const categoryIds = new Map(existingCategories.map((category) => [category.name, category.id]))
  for (const name of CATEGORIES) {
    if (categoryIds.has(name)) {
      console.log(`= kategori sudah ada: ${name}`)
      continue
    }
    const created = await call(`/api/categories?name=${encodeURIComponent(name)}`, {
      method: 'POST',
      token: admin.accessToken,
    })
    categoryIds.set(created.name, created.id)
    console.log(`+ kategori ${name}`)
  }

  const existingProducts = await call('/api/products')
  const productNames = new Set(existingProducts.map((product) => product.name))
  let createdProducts = 0
  for (const product of PRODUCTS) {
    if (productNames.has(product.name)) {
      console.log(`= produk sudah ada: ${product.name}`)
      continue
    }
    await call('/api/products', {
      method: 'POST',
      token: admin.accessToken,
      body: {
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        categoryId: categoryIds.get(product.category),
      },
    })
    createdProducts += 1
    console.log(`+ produk ${product.name}`)
  }

  try {
    await call('/api/auth/register', {
      method: 'POST',
      body: { name: DEMO_NAME, email: DEMO_EMAIL, password: DEMO_PASSWORD },
    })
    console.log(`+ akun demo ${DEMO_EMAIL}`)
  } catch (error) {
    if (error.status === 409) {
      console.log(`= akun demo sudah ada: ${DEMO_EMAIL}`)
    } else {
      throw error
    }
  }

  console.log(`Selesai. ${createdProducts} produk baru ditambahkan.`)
}

main().catch((error) => {
  console.error(`Gagal seed: ${error.message}`)
  process.exitCode = 1
})
