import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Boxes,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Modal } from '../components/Modal'
import { ProductImage } from '../components/ProductImage'
import { EmptyPanel, ErrorPanel, LoadingPanel, Spinner } from '../components/StateViews'
import { useToast } from '../context/ToastContext'
import { queryKeys, useAdminProductMutation, useCategories, useProducts } from '../hooks/useShop'
import { api } from '../lib/api'
import { getErrorMessage } from '../lib/errors'
import { formatRupiah } from '../lib/format'
import type { Category, Product, ProductPayload } from '../lib/types'

function ProductForm({
  product,
  categories,
  onClose,
  onSave,
}: {
  product: Product | null
  categories: Category[]
  onClose: () => void
  onSave: (payload: ProductPayload) => Promise<void>
}) {
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(product ? String(product.price) : '')
  const [stock, setStock] = useState(product ? String(product.stock) : '')
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? '')
  const [categoryId, setCategoryId] = useState(() => {
    const match = categories.find((category) => category.name === product?.categoryName)
    return match ? String(match.id) : ''
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const inputClass =
    'mt-2 w-full rounded-2xl border border-ink/15 bg-white/70 px-4 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const numericPrice = Number(price)
    const numericStock = Number(stock)
    if (name.trim().length === 0) {
      setError('Nama produk wajib diisi.')
      return
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Harga harus berupa angka lebih dari 0.')
      return
    }
    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError('Stok harus berupa bilangan bulat 0 atau lebih.')
      return
    }
    if (categoryId === '') {
      setError('Pilih kategori produk.')
      return
    }

    setSaving(true)
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        price: numericPrice,
        stock: numericStock,
        imageUrl: imageUrl.trim(),
        categoryId: Number(categoryId),
      })
    } catch {
      // Toast error ditangani oleh mutation di halaman admin.
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={product ? 'Edit produk' : 'Tambah produk'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <label className="block">
          <span className="text-sm font-semibold">Nama produk</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contoh: Headphone Wireless"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Deskripsi</span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            placeholder="Ceritakan keunggulan produknya…"
            className={`${inputClass} resize-y`}
          />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-semibold">Harga (Rp)</span>
            <input
              type="number"
              min={0}
              step="any"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="249000"
              className={inputClass}
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Stok</span>
            <input
              type="number"
              min={0}
              step={1}
              value={stock}
              onChange={(event) => setStock(event.target.value)}
              placeholder="10"
              className={inputClass}
            />
          </label>
        </div>
        <label className="block">
          <span className="text-sm font-semibold">Kategori</span>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={inputClass}
          >
            <option value="">Pilih kategori…</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-semibold">URL gambar</span>
          <input
            type="url"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="https://…"
            className={inputClass}
          />
          <span className="mt-1.5 block text-xs text-ink-soft/70">
            Opsional. Boleh kosong; kartu produk akan memakai placeholder.
          </span>
        </label>
        {imageUrl.trim() !== '' ? (
          <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-white/50 p-3">
            <div className="size-20 shrink-0 overflow-hidden rounded-xl bg-paper-dark">
              <ProductImage src={imageUrl.trim()} alt="Pratinjau" className="size-full" />
            </div>
            <p className="text-xs leading-relaxed text-ink-soft">
              Pratinjau gambar. Kalau gambarnya gagal dimuat, placeholder akan
              ditampilkan di katalog.
            </p>
          </div>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-2xl border border-red-900/15 bg-red-50 px-4 py-3 text-sm text-red-900"
          >
            {error}
          </p>
        ) : null}

        <div className="flex items-center justify-end gap-3 border-t border-ink/10 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-semibold transition hover:border-moss/30"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <Spinner className="size-4" /> : null}
            {saving ? 'Menyimpan…' : 'Simpan produk'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function AdminPage() {
  const productsQuery = useProducts()
  const categoriesQuery = useCategories()
  const { save, remove } = useAdminProductMutation()
  const { push } = useToast()
  const queryClient = useQueryClient()
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [categoryName, setCategoryName] = useState('')

  const addCategory = useMutation({
    mutationFn: (name: string) => api.categories.create(name),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      setCategoryName('')
      push('Kategori ditambahkan.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })

  const deleteCategory = useMutation({
    mutationFn: (id: number) => api.categories.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.categories })
      void queryClient.invalidateQueries({ queryKey: queryKeys.products })
      push('Kategori dihapus.')
    },
    onError: (error) => push(getErrorMessage(error), 'error'),
  })

  if (productsQuery.isPending || categoriesQuery.isPending) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <LoadingPanel label="Memuat dashboard…" />
      </div>
    )
  }

  if (productsQuery.isError || categoriesQuery.isError) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorPanel
          message={getErrorMessage(productsQuery.error ?? categoriesQuery.error)}
          onRetry={() => {
            void productsQuery.refetch()
            void categoriesQuery.refetch()
          }}
        />
      </div>
    )
  }

  const products = productsQuery.data
  const categories = categoriesQuery.data
  const totalStock = products.reduce((total, product) => total + product.stock, 0)
  const outOfStock = products.filter((product) => product.stock <= 0).length
  const productCountByCategory = new Map<string, number>()
  for (const product of products) {
    if (!product.categoryName) continue
    productCountByCategory.set(
      product.categoryName,
      (productCountByCategory.get(product.categoryName) ?? 0) + 1,
    )
  }

  const openCreate = () => {
    setEditingProduct(null)
    setDrawerOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditingProduct(product)
    setDrawerOpen(true)
  }

  const handleSave = async (payload: ProductPayload) => {
    await save.mutateAsync({ id: editingProduct?.id, payload })
    setDrawerOpen(false)
  }

  const handleDeleteProduct = (product: Product) => {
    const confirmed = window.confirm(
      `Hapus produk "${product.name}"? Tindakan ini tidak bisa dibatalkan.`,
    )
    if (confirmed) remove.mutate(product.id)
  }

  const handleAddCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = categoryName.trim()
    if (trimmed === '') {
      push('Nama kategori wajib diisi.', 'info')
      return
    }
    addCategory.mutate(trimmed)
  }

  const handleDeleteCategory = (category: Category) => {
    const count = productCountByCategory.get(category.name) ?? 0
    const confirmed = window.confirm(
      count > 0
        ? `Hapus kategori "${category.name}" beserta ${count} produk di dalamnya? Tindakan ini tidak bisa dibatalkan.`
        : `Hapus kategori "${category.name}"?`,
    )
    if (confirmed) deleteCategory.mutate(category.id)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-clay">
            Admin
          </p>
          <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">
            Dashboard toko
          </h1>
          <p className="mt-3 text-sm text-ink-soft">
            Kelola katalog, stok, dan kategori. Perubahan langsung tampil di toko.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void productsQuery.refetch()
              void categoriesQuery.refetch()
            }}
            disabled={productsQuery.isFetching || categoriesQuery.isFetching}
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-moss/40 hover:text-moss disabled:opacity-50"
          >
            <RefreshCw
              className={`size-4 ${productsQuery.isFetching ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Segarkan
          </button>
          <button
            type="button"
            onClick={openCreate}
            disabled={categories.length === 0}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-moss disabled:cursor-not-allowed disabled:opacity-50"
            title={categories.length === 0 ? 'Tambahkan kategori dulu' : undefined}
          >
            <Plus className="size-4" aria-hidden="true" />
            Tambah produk
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total produk', value: products.length, icon: Boxes },
          { label: 'Total stok', value: totalStock, icon: Tags },
          { label: 'Stok habis', value: outOfStock, icon: TriangleAlert },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-3xl border border-ink/10 bg-white/60 px-5 py-4"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-moss/10 text-moss">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                  {stat.label}
                </p>
                <p className="mt-0.5 font-display text-3xl">{stat.value}</p>
              </div>
            </div>
          )
        })}
      </div>

      <section className="mt-12">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-3xl">Produk</h2>
          <p className="text-xs text-ink-soft">{products.length} item</p>
        </div>
        {products.length === 0 ? (
          <div className="mt-6">
            <EmptyPanel
              icon={<Boxes className="size-10" aria-hidden="true" />}
              title="Belum ada produk"
              description={
                categories.length === 0
                  ? 'Buat setidaknya satu kategori, lalu tambahkan produk pertama.'
                  : 'Tambahkan produk pertama supaya katalog terisi.'
              }
              action={
                <button
                  type="button"
                  onClick={openCreate}
                  disabled={categories.length === 0}
                  className="rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Tambah produk
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-3xl border border-ink/10 bg-white/60">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-ink/10 text-xs uppercase tracking-[0.12em] text-ink-soft">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">
                    Produk
                  </th>
                  <th scope="col" className="px-5 py-4 font-bold">
                    Kategori
                  </th>
                  <th scope="col" className="px-5 py-4 font-bold">
                    Harga
                  </th>
                  <th scope="col" className="px-5 py-4 font-bold">
                    Stok
                  </th>
                  <th scope="col" className="px-5 py-4 text-right font-bold">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {products.map((product) => {
                  const deleting = remove.isPending && remove.variables === product.id
                  return (
                    <tr key={product.id} className="align-middle">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-paper-dark">
                            <ProductImage
                              src={product.imageUrl}
                              alt={product.name}
                              className="size-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold">{product.name}</p>
                            <p className="max-w-64 truncate text-xs text-ink-soft">
                              {product.description || '—'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-ink-soft">
                        {product.categoryName ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span
                          className={
                            product.stock <= 0
                              ? 'rounded-full border border-red-900/15 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-900'
                              : product.stock <= 5
                                ? 'rounded-full border border-sun/50 bg-sun/20 px-2.5 py-1 text-xs font-semibold text-amber-900'
                                : 'text-ink-soft'
                          }
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(product)}
                            className="grid size-9 place-items-center rounded-full text-ink-soft transition hover:bg-moss/10 hover:text-moss"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            disabled={deleting}
                            className="grid size-9 place-items-center rounded-full text-ink-soft transition hover:bg-red-50 hover:text-red-800 disabled:opacity-40"
                            aria-label={`Hapus ${product.name}`}
                          >
                            {deleting ? (
                              <Spinner className="size-4" />
                            ) : (
                              <Trash2 className="size-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl">Kategori</h2>
        <div className="mt-6 rounded-3xl border border-ink/10 bg-white/60 p-5 sm:p-6">
          <form onSubmit={handleAddCategory} className="flex flex-col gap-3 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Nama kategori baru</span>
              <input
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
                placeholder="Nama kategori baru…"
                className="w-full rounded-full border border-ink/15 bg-white/70 px-5 py-3 text-sm outline-none transition placeholder:text-ink-soft/50 focus:border-moss/50 focus:ring-4 focus:ring-moss/10"
              />
            </label>
            <button
              type="submit"
              disabled={addCategory.isPending}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-moss px-6 py-3 text-sm font-semibold text-paper transition hover:bg-moss-dark disabled:opacity-50"
            >
              {addCategory.isPending ? <Spinner className="size-4" /> : <Plus className="size-4" aria-hidden="true" />}
              Tambah
            </button>
          </form>

          <ul className="mt-6 flex flex-wrap gap-2">
            {categories.length === 0 ? (
              <li className="text-sm text-ink-soft">Belum ada kategori.</li>
            ) : (
              categories.map((category) => (
                <li
                  key={category.id}
                  className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1.5 pl-4 pr-1.5 text-sm"
                >
                  <span className="font-semibold">{category.name}</span>
                  <span className="text-xs text-ink-soft">
                    {productCountByCategory.get(category.name) ?? 0}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(category)}
                    disabled={deleteCategory.isPending}
                    aria-label={`Hapus kategori ${category.name}`}
                    className="grid size-7 place-items-center rounded-full text-ink-soft transition hover:bg-red-50 hover:text-red-800 disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      {drawerOpen ? (
        <ProductForm
          key={editingProduct?.id ?? 'new'}
          product={editingProduct}
          categories={categories}
          onClose={() => setDrawerOpen(false)}
          onSave={handleSave}
        />
      ) : null}
    </div>
  )
}
