
import { useState, useEffect, useCallback, Fragment } from 'react'
import { useStore, formatPrice, type CurrencyCode } from '@/store/useStore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  ArrowLeft,
  DollarSign,
  Users,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  Search,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  LogOut,
  Bell,
  Upload,
  X,
  Landmark,
  MapPin,
  Truck,
  ShieldCheck,
  Menu,
  Mail,
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'

const PIE_COLORS = ['#B8860B', '#DAA520', '#F0C040', '#C8A415']

// â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type NavItem = 'dashboard' | 'products' | 'orders' | 'users' | 'analytics' | 'settings' | 'stock' | 'finance'

interface NavConfig {
  id: NavItem
  label: string
  icon: React.ElementType
}

const navItems: NavConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'stock', label: 'Stock', icon: Package },
  { id: 'finance', label: 'Finance', icon: Landmark },
  { id: 'settings', label: 'Settings', icon: Settings },
]

const orderStatusStyles: Record<string, string> = {
  pending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  processing: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  shipped: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  completed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
  returned: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
}

// â”€â”€ Custom Tooltip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function CustomLineTooltip({ active, payload, label, currency }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 shadow-xl">
      <p className="text-xs text-[#8A8578]">{label}</p>
      <p className="text-sm font-semibold text-[#F5F0E8]">
        {formatPrice(payload[0].value, currency ?? 'USD')}
      </p>
    </div>
  )
}

function CustomPieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 shadow-xl">
      <p className="text-sm font-semibold text-[#F5F0E8]">{payload[0].name}</p>
      <p className="text-xs text-[#8A8578]">{payload[0].value}%</p>
    </div>
  )
}

// â”€â”€ Product Form Modal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface ApiProduct {
  id: string
  name: string
  description: string
  price: number
  regularPrice?: number
  discount?: number
  discountPrice?: number
  image: string
  imageFront?: string
  imageBack?: string
  imageLeft?: string
  imageRight?: string
  category: string
  capacity?: string
  sizes?: string
  stock: number
  quantity: number
  isVisible: boolean
  featured: boolean
  trending: boolean
  sku?: string
}

const EMPTY_FORM = {
  name: '',
  description: '',
  regularPrice: '',
  discount: '',
  image: '',
  imageFront: '',
  imageBack: '',
  imageLeft: '',
  imageRight: '',
  category: 'Male',
  capacity: '50ml',
  sizes: '',
  quantity: '0',
  sku: '',
  isVisible: true,
  trending: false,
}

function ProductFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: ApiProduct
  onClose: () => void
  onSaved: (product: ApiProduct) => void
}) {
  const [form, setForm] = useState(
    initial
      ? {
          name: initial.name,
          description: initial.description,
          regularPrice: String(initial.regularPrice ?? initial.price),
          discount: String(initial.discount ?? ''),
          image: initial.image,
          imageFront: initial.imageFront ?? '',
          imageBack: initial.imageBack ?? '',
          imageLeft: initial.imageLeft ?? '',
          imageRight: initial.imageRight ?? '',
          category: initial.category,
          capacity: initial.capacity ?? '50ml',
          sizes: initial.sizes ?? '',
          quantity: String(initial.quantity),
          sku: initial.sku ?? '',
          isVisible: initial.isVisible ?? true,
          trending: initial.trending,
        }
      : EMPTY_FORM
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState<string | null>(null)

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  async function compressImage(file: File): Promise<File> {
    if (file.size <= 2 * 1024 * 1024) return file
    if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
    try {
      const bitmap = await createImageBitmap(file)
      const maxW = 1200
      const scale = Math.min(1, maxW / bitmap.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(bitmap.width * scale)
      canvas.height = Math.round(bitmap.height * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) return file
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/webp', 0.85))
      if (!blob || blob.size >= file.size) return file
      return new File([blob], file.name.replace(/\.\w+$/, '.webp'), { type: 'image/webp' })
    } catch {
      return file
    }
  }

  async function uploadImageFile(raw: File, field: string) {
    setUploading(field)
    setError('')
    try {
      const file = await compressImage(raw)
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Image too large. Max 5MB')
      }
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Upload failed')
      set(field, data.url)
      return true
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Image upload failed')
      return false
    } finally {
      setUploading(null)
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, field: string) {
    const raw = e.target.files?.[0]
    if (!raw) return
    await uploadImageFile(raw, field)
    e.target.value = ''
  }

  function handlePaste(e: ClipboardEvent) {
    if (uploading || saving) return
    const items = e.clipboardData?.items
    if (!items) return
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (!file) continue
        e.preventDefault()
        const slots = ['imageFront', 'imageBack', 'imageLeft', 'imageRight'] as const
        const empty = slots.find(k => !form[k])
        const field = empty || 'imageFront'
        void uploadImageFile(file, field)
        return
      }
    }
  }

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => handlePaste(e)
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const url = initial ? `/api/admin/products/${initial.id}` : '/api/admin/products'
      const method = initial ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Error ${res.status}`)
      const saved: ApiProduct = {
        ...data,
        quantity: data.quantity ?? data.stock ?? 0,
        trending: data.trending ?? data.featured ?? false,
        image: data.image || '',
        isVisible: data.isVisible ?? true,
      }
      onSaved(saved)
      onClose()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSaving(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 text-sm text-[#F5F0E8] placeholder:text-[#6B6558] focus:outline-none focus:ring-2 focus:ring-gold/30'
  const labelCls = 'mb-1 block text-xs font-medium text-[#8A8578]'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[rgba(201,168,76,0.1)] px-4 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-[#F5F0E8]">
            {initial ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose} className="text-[#6B6558] hover:text-[#8A8578] text-xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className={labelCls}>Name *</label>
              <input required className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Product name" />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Description</label>
              <textarea className={inputCls} rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} placeholder="Description" />
            </div>
            <div>
              <label className={labelCls}>Regular Price *</label>
              <input required type="number" step="0.01" className={inputCls} value={form.regularPrice} onChange={(e) => set('regularPrice', e.target.value)} placeholder="Original price" />
            </div>
            <div>
              <label className={labelCls}>Discount</label>
              <input type="number" step="0.01" className={inputCls} value={form.discount} onChange={(e) => set('discount', e.target.value)} placeholder="Discount amount" />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Selling Price (auto-calculated)</label>
              <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 text-sm text-[#B8860B] font-semibold">
                {form.regularPrice && Number(form.regularPrice) > 0
                  ? (Number(form.regularPrice) - (Number(form.discount) || 0)).toFixed(2)
                  : '—'}
              </div>
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Product Images <span className="text-[10px] text-[#6B6558] font-normal">(Ctrl+V se paste bhi kar sakte ho)</span></label>
              <div className="grid grid-cols-2 gap-3">
                {(['Front', 'Back', 'Left', 'Right'] as const).map(angle => {
                  const key = `image${angle}` as const
                  return (
                    <div key={angle}>
                      <p className="mb-1 text-[10px] uppercase tracking-wider text-[#6B6558]">{angle} View</p>
                      {form[key] ? (
                        <div className="relative inline-block w-full">
                          <img src={form[key]} alt={angle} className="h-28 w-full rounded-lg object-cover border border-[rgba(201,168,76,0.2)]" />
                          <button
                            type="button"
                            onClick={() => set(key, '')}
                            className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-full h-28 rounded-lg border-2 border-dashed border-[rgba(201,168,76,0.2)] bg-[#1E1E1E] cursor-pointer hover:border-[#B8860B]/40 transition-colors">
                          {uploading === key ? (
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#B8860B] border-t-transparent" />
                          ) : (
                            <Upload className="h-5 w-5 text-[#6B6558]" />
                          )}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, key)} disabled={uploading !== null} />
                        </label>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
            <div>
              <label className={labelCls}>Category *</label>
              <select required className={inputCls} value={form.category} onChange={(e) => set('category', e.target.value)}>
                {['Male', 'Female'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Capacity *</label>
              <select required className={inputCls} value={form.capacity} onChange={(e) => set('capacity', e.target.value)}>
                {['5ml', '10ml', '15ml', '20ml', '25ml', '30ml', '50ml', '75ml', '100ml', '125ml', '150ml', '200ml'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Quantity</label>
              <input type="number" className={inputCls} value={form.quantity} onChange={(e) => set('quantity', e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className={labelCls}>SKU *</label>
              <input required className={inputCls} value={form.sku} onChange={(e) => set('sku', e.target.value)} placeholder="e.g. GHFT9524SAAA" />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Sizes (comma separated)</label>
              <input className={inputCls} value={form.sizes} onChange={(e) => set('sizes', e.target.value)} placeholder="S, M, L, XL" />
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-[#8A8578] cursor-pointer">
                <input type="checkbox" checked={form.trending} onChange={(e) => set('trending', e.target.checked)} className="rounded" />
                Trending
              </label>
              <label className="flex items-center gap-2 text-sm text-[#8A8578] cursor-pointer">
                <input type="checkbox" checked={form.isVisible} onChange={(e) => set('isVisible', e.target.checked)} className="rounded" />
                Visible
              </label>
            </div>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-[rgba(201,168,76,0.1)] px-4 py-2 text-sm text-[#8A8578] hover:bg-[#1E1E1E]">Cancel</button>
            <button type="submit" disabled={saving || !!uploading} className="rounded-lg bg-[#B8860B] px-4 py-2 text-sm font-medium text-white hover:opacity-80 disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// â”€â”€ Products Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function ProductsPanel() {
  const currency = useStore((s) => s.currency)
  const fmt = (v: number | string) => formatPrice(v, currency)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')
  const [apiProducts, setApiProducts] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [initialLoad, setInitialLoad] = useState(true)
  const [apiError, setApiError] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<ApiProduct | undefined>()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const categories = ['All', 'Male', 'Female']

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    setApiError('')
    try {
      const params = new URLSearchParams()
      if (filterCat !== 'All') params.set('category', filterCat)
      if (search) params.set('search', search)
      const res = await fetch(`/api/admin/products?${params}`)
      const data = await res.json().catch(() => ([]))
      if (!res.ok) throw new Error(data?.error || `Error ${res.status}`)
      setApiProducts(Array.isArray(data) ? data : data?.products ?? [])
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Failed to load products')
    } finally {
      setLoading(false)
      setInitialLoad(false)
    }
  }, [filterCat, search])

  useEffect(() => {
    const t = setTimeout(fetchProducts, 150)
    return () => clearTimeout(t)
  }, [fetchProducts])

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Delete failed')
      }
      setApiProducts((prev) => prev.filter((p) => p.id !== id))
    } catch {
      alert('Failed to delete product')
    } finally {
      setDeletingId(null)
    }
  }

  function handleProductSaved(saved: ApiProduct) {
    setApiProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id)
      if (exists) return prev.map((p) => (p.id === saved.id ? { ...p, ...saved } : p))
      return [saved, ...prev]
    })
  }

  return (
    <div>
      {showModal && (
        <ProductFormModal
          initial={editProduct}
          onClose={() => { setShowModal(false); setEditProduct(undefined) }}
          onSaved={handleProductSaved}
        />
      )}

      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Products</h1>
          <p className="mt-1 text-sm text-[#8A8578]">
            Manage your store&apos;s product catalog ({apiProducts.length} total)
          </p>
        </div>
        <button
          onClick={() => { setEditProduct(undefined); setShowModal(true) }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B8860B] px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6558]" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] py-2 pl-9 pr-3 text-sm text-[#F5F0E8] placeholder:text-[#6B6558] focus:outline-none focus:ring-2 focus:ring-gold/30"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                filterCat === cat
                  ? 'bg-[#B8860B] text-white'
                  : 'bg-[#141414] border border-[rgba(201,168,76,0.1)] text-[#8A8578] hover:bg-[#1E1E1E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Table */}
      <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardContent className="p-0">
          {loading || initialLoad ? (
            <div className="flex h-48 items-center justify-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#B8860B] border-t-transparent" />
              <p className="text-sm text-[#6B6558]">Loading products...</p>
            </div>
          ) : apiError ? (
            <div className="flex h-48 flex-col items-center justify-center gap-2">
              <p className="text-sm text-red-500">{apiError}</p>
              <button onClick={fetchProducts} className="text-xs text-[#8A8578] underline">Retry</button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-[rgba(201,168,76,0.1)] hover:bg-transparent">
                  <TableHead className="text-[#8A8578] w-16">Image</TableHead>
                  <TableHead className="text-[#8A8578]">Product</TableHead>
                  <TableHead className="text-[#8A8578]">Category</TableHead>
                  <TableHead className="text-[#8A8578]">Price</TableHead>
                  <TableHead className="text-[#8A8578]">Sizes</TableHead>
                  <TableHead className="text-[#8A8578]">Qty</TableHead>
                  <TableHead className="text-[#8A8578]">Status</TableHead>
                  <TableHead className="text-[#8A8578] text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apiProducts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-sm text-[#6B6558]">
                      No products found.
                    </TableCell>
                  </TableRow>
                ) : (
                  apiProducts.map((product) => (
                    <TableRow key={product.id} className="border-[rgba(201,168,76,0.1)] hover:bg-[#1E1E1E]">
                      <TableCell>
                        <div className="h-12 w-12 overflow-hidden rounded-lg bg-[#1E1E1E]">
                          <img src={product.imageFront || product.image || undefined} alt={product.name} className="h-full w-full object-cover" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-[#F5F0E8]">{product.name}</p>
                        <p className="mt-0.5 max-w-xs truncate text-xs text-[#6B6558]">{product.description}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="border-[rgba(201,168,76,0.15)] text-xs text-[#8A8578]">
                          {product.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-semibold text-[#F5F0E8]">{fmt(product.price)}</span>
                        {product.regularPrice ? (
                          <span className="ml-1.5 text-xs text-[#6B6558] line-through">{fmt(product.regularPrice)}</span>
                        ) : null}
                        {product.discount ? (
                          <span className="ml-1.5 text-[10px] text-green-400">-{fmt(product.discount)}</span>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {(product.sizes || '').split(',').filter(Boolean).map((s: string) => (
                            <span key={s.trim()} className="rounded bg-[#1E1E1E] px-1.5 py-0.5 text-xs text-[#8A8578]">{s.trim()}</span>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm text-[#F5F0E8]">{product.quantity ?? 0}</span>
                      </TableCell>
                      <TableCell>
                        {product.trending ? (
                          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs hover:bg-emerald-500/15">Trending</Badge>
                        ) : product.isVisible ? (
                          <Badge variant="outline" className="border-[rgba(201,168,76,0.15)] text-xs text-[#6B6558]">Active</Badge>
                        ) : (
                          <Badge variant="outline" className="border-red-500/20 text-xs text-red-400">Hidden</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => { setEditProduct(product); setShowModal(true) }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[rgba(201,168,76,0.1)] text-[#8A8578] transition-colors hover:bg-[#1E1E1E] hover:text-[#F5F0E8]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <p className="mt-3 text-xs text-[#6B6558]">
        Showing {apiProducts.length} products
      </p>
    </div>
  )
}

// â”€â”€ Dashboard Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function DashboardPanel() {
  const currency = useStore((s) => s.currency)
  const fmt = (v: number | string) => formatPrice(v, currency)
  const [orders, setOrders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    fetch('/api/admin/orders').then(r => r.json()).then(d => setOrders(Array.isArray(d) ? d : d?.orders ?? []))
    fetch('/api/admin/products').then(r => r.json()).then(d => setProducts(Array.isArray(d) ? d : d?.products ?? []))
  }, [])

  const totalRevenue = orders.filter((o: any) => o.status?.toLowerCase() === 'completed').reduce((sum: number, o: any) => sum + Number(o.total), 0)
  const totalOrders = orders.length
  const totalProducts = products.length

  // sales per day (last 7 days)
  const salesData = (() => {
    const days: Record<string, number> = {}
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(d.getDate() - i)
      days[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0
    }
    orders.forEach((o: any) => {
      const label = new Date(o.createdAt).toLocaleDateString('en-US', { weekday: 'short' })
      if (label in days) days[label] += Number(o.total)
    })
    return Object.entries(days).map(([day, sales]) => ({ day, sales }))
  })()

  // category distribution from products
  const categoryData = (() => {
    const counts: Record<string, number> = {}
    products.forEach((p: any) => { counts[p.category] = (counts[p.category] || 0) + 1 })
    const total = products.length || 1
    return Object.entries(counts).map(([name, count]) => ({ name, value: Math.round((count / total) * 100) }))
  })()

  const stats = [
    { title: 'Revenue', value: fmt(totalRevenue), icon: DollarSign },
    { title: 'Orders', value: String(totalOrders), icon: ShoppingCart },
    { title: 'Products', value: String(totalProducts), icon: Package },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Dashboard</h1>
        <p className="mt-1 text-sm text-[#8A8578]">
          Welcome back! Here&apos;s an overview of your store performance.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-[rgba(201,168,76,0.1)] bg-[#141414] py-4">
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-[#8A8578]">
                {stat.title}
              </CardTitle>
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DAA520]/20">
                <stat.icon className="h-4 w-4 text-[#B8860B]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F5F0E8]">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#F5F0E8]">Sales Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
                  <XAxis dataKey="day" stroke="#8A8578" tick={{ fill: '#8A8578', fontSize: 12 }} axisLine={{ stroke: 'rgba(201,168,76,0.15)' }} tickLine={false} />
                  <YAxis stroke="#8A8578" tick={{ fill: '#8A8578', fontSize: 12 }} axisLine={{ stroke: 'rgba(201,168,76,0.15)' }} tickLine={false} tickFormatter={(v) => fmt(v / 1000).replace('.00', '') + 'k'} />
                  <Tooltip content={<CustomLineTooltip currency={currency} />} />
                  <Line type="monotone" dataKey="sales" stroke="#B8860B" strokeWidth={2.5} dot={{ fill: '#B8860B', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#DAA520', strokeWidth: 2, stroke: '#fff' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-[#F5F0E8]">Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-72 items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={4} dataKey="value" stroke="none">
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
              {categoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }} />
                  <span className="text-xs text-[#8A8578]">
                    {entry.name}{' '}
                    <span className="font-medium text-[#8A8578]">{entry.value}%</span>
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="mb-6 border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#F5F0E8]">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-[rgba(201,168,76,0.1)] hover:bg-transparent">
                <TableHead className="text-[#8A8578]">Order ID</TableHead>
                <TableHead className="text-[#8A8578]">Customer</TableHead>
                <TableHead className="text-[#8A8578]">Amount</TableHead>
                <TableHead className="text-[#8A8578]">Status</TableHead>
                <TableHead className="text-[#8A8578]">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-sm text-[#6B6558]">No orders yet.</TableCell>
                </TableRow>
              ) : (
                orders.slice(0, 6).map((order: any) => (
                  <TableRow key={order.id} className="border-[rgba(201,168,76,0.1)] hover:bg-[#1E1E1E]">
                    <TableCell className="font-mono text-sm font-medium text-[#F5F0E8]">{order.id}</TableCell>
                    <TableCell>
                      <p className="text-sm text-[#F5F0E8]">{order.name}</p>
                      <p className="text-xs text-[#6B6558]">{order.email}</p>
                    </TableCell>
                    <TableCell className="font-medium text-[#F5F0E8]">{fmt(order.total)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs capitalize ${orderStatusStyles[order.status] || ''}`}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-[#8A8578]">
                      {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Top Products */}
      <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-[#F5F0E8]">Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {products.length === 0 ? (
              <p className="text-center text-sm text-[#6B6558] py-8">No products yet.</p>
            ) : (
              products
                .sort((a: any, b: any) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
                .slice(0, 5).map((product: any, index: number) => (
                <div key={product.id} className="flex items-center gap-4 rounded-lg p-3 transition-colors hover:bg-[#1E1E1E]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DAA520]/20 text-xs font-bold text-[#B8860B]">
                    {index + 1}
                  </span>
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#1E1E1E]">
                    <img src={product.imageFront || product.image || undefined} alt={product.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#F5F0E8]">{product.name}</p>
                    <p className="text-xs text-[#8A8578]">{product.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#F5F0E8]">{fmt(product.price)}</p>
                    <p className="text-xs text-[#8A8578]">stock: {product.stock ?? 0}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// â”€â”€ Orders Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface OrderItem {
  name: string
  price: number
  quantity: number
  size?: string
  color?: string
  image?: string
  imageFront?: string
}

interface CodInfo {
  fullName: string | null
  phone: string | null
  email: string | null
  houseNumber: string | null
  street: string | null
  city: string | null
  province: string | null
  postalCode: string | null
  orderNotes: string | null
}

interface CustomerOrderType {
  id: string
  name: string
  email: string
  total: number
  shippingCost: number
  status: string
  paymentMethod?: string
  paymentReceipt?: string | null
  confirmationSentAt?: string | null
  items: string
  createdAt: string
  cod?: CodInfo | null
}

const STATUS_OPTIONS = ['pending', 'processing', 'shipped', 'completed', 'cancelled', 'returned']

function OrdersPanel() {
  const currency = useStore((s) => s.currency)
  const fmt = (v: number | string) => formatPrice(v, currency)
  const [orders, setOrders] = useState<CustomerOrderType[]>([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [shippingUpdatingId, setShippingUpdatingId] = useState<string | null>(null)
  const [viewReceipt, setViewReceipt] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/orders')
      .then(async (r) => {
        const data = await r.json().catch(() => ([]))
        if (!r.ok) throw new Error(data?.error || `Error ${r.status}`)
        setOrders(Array.isArray(data) ? data : data?.orders ?? [])
      })
      .catch((err) => setFetchError(err.message))
      .finally(() => setLoading(false))
  }, [])

  async function handleStatusChange(id: string, status: string) {
    setUpdatingId(id)
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      })
      if (res.ok) {
        const updated = await res.json()
        setOrders((prev) => prev.map((o) => o.id === id ? {
          ...o,
          status,
          confirmationSentAt: updated.confirmationSentAt ?? o.confirmationSentAt,
        } : o))
      }
    } finally {
      setUpdatingId(null)
    }
  }

  function parseItems(itemsStr: string): OrderItem[] {
    try { return JSON.parse(itemsStr) } catch { return [] }
  }

  async function handleShippingToggle(orderId: string, currentShippingCost: number) {
    if (shippingUpdatingId === orderId) return
    const newShipping = currentShippingCost > 0 ? 0 : 250
    setShippingUpdatingId(orderId)
    setOrders((prev) => prev.map((o) =>
      o.id === orderId ? { ...o, shippingCost: newShipping } : o
    ))
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: orderId, shippingCost: newShipping }),
      })
      if (res.ok) {
        const updated = await res.json()
        setOrders((prev) => prev.map((o) =>
          o.id === orderId ? { ...o, shippingCost: newShipping, total: updated.totalAmount } : o
        ))
      } else {
        setOrders((prev) => prev.map((o) =>
          o.id === orderId ? { ...o, shippingCost: currentShippingCost } : o
        ))
      }
    } catch {
      setOrders((prev) => prev.map((o) =>
        o.id === orderId ? { ...o, shippingCost: currentShippingCost } : o
      ))
    } finally {
      setShippingUpdatingId(null)
    }
  }

  const shortId = (id: string) => id

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Customer Orders</h1>
        <p className="mt-1 text-sm text-[#8A8578]">{orders.length} total orders</p>
      </div>
      <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-[#6B6558]">Loading orders...</p>
            </div>
          ) : fetchError ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-red-500">{fetchError}</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-[#6B6558]">No orders yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-[rgba(201,168,76,0.1)] hover:bg-transparent">
                  <TableHead className="text-[#8A8578]">Order ID</TableHead>
                  <TableHead className="text-[#8A8578]">Customer</TableHead>
                  <TableHead className="text-[#8A8578]">Items</TableHead>
                  <TableHead className="text-[#8A8578]">Amount</TableHead>
                  <TableHead className="text-[#8A8578]">Status</TableHead>
                  <TableHead className="text-[#8A8578]">Date</TableHead>
                  <TableHead className="text-[#8A8578] text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const items = parseItems(order.items)
                  const isExpanded = expandedId === order.id
                  return (
                    <Fragment key={order.id}>
                      <TableRow className="border-[rgba(201,168,76,0.1)] hover:bg-[#1E1E1E]">
                        <TableCell className="font-mono text-sm font-medium text-[#F5F0E8]">
                          {shortId(order.id)}
                        </TableCell>
                        <TableCell>
                          <p className="text-sm font-medium text-[#F5F0E8]">{order.name}</p>
                          <p className="text-xs text-[#6B6558]">{order.email}</p>
                          {order.paymentMethod && (
                            <span className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${order.paymentMethod === 'cod' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-blue-500/15 text-blue-400'}`}>
                              {order.paymentMethod === 'cod' ? 'COD' : order.paymentMethod === 'bank' ? 'Bank' : order.paymentMethod}
                            </span>
                          )}
                          {order.paymentMethod === 'bank' && (
                            <span className={`mt-1 ml-1 inline-block rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${order.paymentReceipt ? 'bg-amber-500/15 text-amber-400' : 'bg-red-500/15 text-red-400'}`}>
                              {order.paymentReceipt ? 'Receipt ✓' : 'No Receipt'}
                            </span>
                          )}
                          {order.confirmationSentAt ? (
                            <span
                              className="mt-1 block w-fit rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-400"
                              title={`Email sent: ${new Date(order.confirmationSentAt).toLocaleString()}`}
                            >
                              Email Sent ✓
                            </span>
                          ) : order.email ? (
                            <span className="mt-1 block w-fit rounded bg-yellow-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-yellow-400">
                              Email Not Sent
                            </span>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => setExpandedId(isExpanded ? null : order.id)}
                            className="flex items-center gap-1.5 rounded-lg border border-[rgba(201,168,76,0.1)] px-2.5 py-1 text-xs text-[#8A8578] hover:bg-[#1E1E1E] transition-colors"
                          >
                            {items.length} {items.length === 1 ? 'item' : 'items'}
                            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          </button>
                        </TableCell>
                        <TableCell className="font-semibold text-[#F5F0E8]">
                          {fmt(order.total)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`text-xs capitalize ${orderStatusStyles[order.status] || ''}`}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-[#8A8578]">
                          {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </TableCell>
                        <TableCell className="text-right">
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-2 py-1 text-xs text-[#F5F0E8] focus:outline-none focus:ring-2 focus:ring-gold/30 disabled:opacity-50"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                            ))}
                          </select>
                        </TableCell>
                      </TableRow>
                      {isExpanded && (
                        <TableRow className="bg-[#141414]/80 hover:bg-[#1E1E1E]/80 border-[rgba(201,168,76,0.1)]">
                          <TableCell colSpan={7} className="px-6 py-3">
                            <div className="space-y-4">
                              <div className="flex flex-wrap gap-3">
                                {items.map((item, i) => (
                                  <div key={`${item.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] px-3 py-2.5 shadow-sm min-w-[220px]">
                                    {item.imageFront || item.image ? (
                                      <img src={item.imageFront || item.image} alt={item.name} className="h-12 w-12 rounded-lg object-cover flex-shrink-0" />
                                    ) : (
                                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#1E1E1E] flex-shrink-0">
                                        <Package className="h-6 w-6 text-[#6B6558]" />
                                      </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <p className="text-sm font-medium text-[#F5F0E8] truncate">{item.name}</p>
                                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#8A8578] flex-wrap">
                                        <span>{fmt(item.price)}</span>
                                        <span>x{item.quantity}</span>
                                        {item.size && <span className="rounded bg-[#1E1E1E] px-1.5 py-0.5">{item.size}</span>}
                                        {item.color && <span className="rounded bg-[#1E1E1E] px-1.5 py-0.5">{item.color}</span>}
                                      </div>
                                    </div>
                                    <p className="text-sm font-bold text-[#F5F0E8] ml-2 flex-shrink-0">
                                      {fmt(Number(item.price) * item.quantity)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                              {order.paymentMethod === 'cod' && order.cod && (
                                <div className="rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4">
                                  <h4 className="text-sm font-semibold text-gold mb-3 flex items-center gap-2"><MapPin className="h-4 w-4" /> COD Delivery Address</h4>
                                  <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                                    <div><span className="text-[#8A8578]">Full Name:</span> <span className="text-[#F5F0E8]">{order.cod.fullName || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">Phone:</span> <span className="text-[#F5F0E8]">{order.cod.phone || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">Email:</span> <span className="text-[#F5F0E8]">{order.cod.email || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">House / Flat:</span> <span className="text-[#F5F0E8]">{order.cod.houseNumber || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">Street / Area:</span> <span className="text-[#F5F0E8]">{order.cod.street || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">City:</span> <span className="text-[#F5F0E8]">{order.cod.city || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">Province:</span> <span className="text-[#F5F0E8]">{order.cod.province || '-'}</span></div>
                                    <div><span className="text-[#8A8578]">Postal Code:</span> <span className="text-[#F5F0E8]">{order.cod.postalCode || '-'}</span></div>
                                    {order.cod.orderNotes && (
                                      <div className="col-span-2"><span className="text-[#8A8578]">Order Notes:</span> <span className="text-[#F5F0E8]">{order.cod.orderNotes}</span></div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {order.paymentMethod === 'bank' && (
                                <div className="rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4">
                                  <h4 className="text-sm font-semibold text-gold mb-3 flex items-center gap-2"><Landmark className="h-4 w-4" /> Bank Transfer Payment</h4>
                                  {order.paymentReceipt ? (
                                    <div className="flex flex-wrap items-center gap-4">
                                      <button
                                        onClick={() => setViewReceipt(order.paymentReceipt!)}
                                        className="group shrink-0"
                                        title="View full size receipt"
                                      >
                                        <img
                                          src={order.paymentReceipt}
                                          alt="Payment receipt"
                                          className="h-28 w-28 rounded-lg border border-[rgba(201,168,76,0.2)] object-cover transition-transform group-hover:scale-105"
                                        />
                                      </button>
                                      <div className="min-w-[200px] flex-1">
                                        <p className="text-sm text-[#F5F0E8] flex items-center gap-1.5">
                                          <ShieldCheck className="h-4 w-4 text-emerald-400" />
                                          Payment receipt uploaded by customer
                                        </p>
                                        <p className="mt-1 text-xs text-[#8A8578]">
                                          Check the screenshot for the transferred amount, then confirm the order so it can be delivered.
                                        </p>
                                        <div className="mt-3 flex flex-wrap gap-2">
                                          <button
                                            onClick={() => setViewReceipt(order.paymentReceipt!)}
                                            className="rounded-lg border border-[rgba(201,168,76,0.3)] px-3 py-1.5 text-xs text-gold hover:bg-gold/10 transition-colors"
                                          >
                                            View Receipt
                                          </button>
                                          {order.status === 'pending' && (
                                            <button
                                              disabled={updatingId === order.id}
                                              onClick={() => handleStatusChange(order.id, 'processing')}
                                              className="rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-black hover:brightness-110 transition-all disabled:opacity-50"
                                            >
                                              Confirm Order
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-red-400">No payment receipt has been uploaded for this order yet.</p>
                                  )}
                                </div>
                              )}

                              <div className="rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4">
                                <h4 className="text-sm font-semibold text-gold mb-3 flex items-center gap-2"><Mail className="h-4 w-4" /> Customer Email</h4>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="truncate text-sm text-[#F5F0E8]">{order.email || 'No email provided'}</p>
                                    <p className="mt-1 text-xs text-[#6B6558]">
                                      {order.confirmationSentAt
                                        ? `Order email sent ${new Date(order.confirmationSentAt).toLocaleString()}`
                                        : 'Order email will send when customer places the order'}
                                    </p>
                                  </div>
                                  {order.confirmationSentAt ? (
                                    <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs">Sent ✓</Badge>
                                  ) : (
                                    <Badge variant="outline" className="border-yellow-500/30 text-xs text-yellow-400">Not Sent</Badge>
                                  )}
                                </div>
                              </div>

                              <div className="rounded-xl border border-[rgba(201,168,76,0.1)] bg-[#141414] p-4">
                                <h4 className="text-sm font-semibold text-gold mb-3 flex items-center gap-2"><Truck className="h-4 w-4" /> Shipping</h4>
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm text-[#F5F0E8]">{order.shippingCost > 0 ? `PKR ${order.shippingCost.toLocaleString()}` : 'Free Shipping'}</p>
                                    <p className="text-xs text-[#6B6558]">Toggle to enable/disable shipping charges for this order</p>
                                  </div>
                                  <button
                                    disabled={shippingUpdatingId === order.id}
                                    onClick={() => handleShippingToggle(order.id, order.shippingCost)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-50 ${order.shippingCost > 0 ? 'bg-gold' : 'bg-[#333]'}`}
                                  >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${order.shippingCost > 0 ? 'translate-x-6' : 'translate-x-1'}`} />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {viewReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setViewReceipt(null)}
        >
          <div className="max-h-[90vh] max-w-3xl overflow-auto rounded-xl border border-[rgba(201,168,76,0.2)] bg-[#141414] p-4" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gold">Payment Receipt</h4>
              <button
                onClick={() => setViewReceipt(null)}
                aria-label="Close receipt"
                className="rounded-lg border border-[rgba(201,168,76,0.2)] p-1.5 text-[#8A8578] hover:text-gold"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img src={viewReceipt} alt="Payment receipt full size" className="mx-auto max-h-[75vh] w-auto rounded-lg" />
          </div>
        </div>
      )}
    </div>
  )
}

// â”€â”€ Analytics Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const PIE_COLORS2 = ['#B8860B', '#DAA520', '#F0C040', '#C8A415', '#E8B84B']
const STATUS_COLORS: Record<string, string> = {
  pending: '#EAB308', processing: '#3B82F6', shipped: '#0EA5E9',
  completed: '#10B981', cancelled: '#EF4444',
}

function AnalyticsPanel({ onNavigate }: { onNavigate: (nav: NavItem) => void }) {
  const currency = useStore((s) => s.currency)
  const fmt = (v: number | string) => formatPrice(v, currency)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/analytics')
      .then(async r => {
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || `Error ${r.status}`)
        setData(d)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex h-96 items-center justify-center"><p className="text-sm text-[#6B6558]">Loading analytics...</p></div>
  if (error) return <div className="flex h-96 items-center justify-center"><p className="text-sm text-red-500">{error}</p></div>
  if (!data) return null

  const { kpis, monthlyRevenueData, ordersTrendData, dailyUsersData, categoryData, productInterest, orderStatusData, stockAlerts, trendingCategories, genderData, salesByGender, deviceData } = data

  const kpiCards = [
    { title: 'Total Revenue', value: fmt(kpis.totalRevenue), icon: DollarSign, nav: null },
    { title: 'Total Orders', value: kpis.totalOrders, icon: ShoppingCart, nav: 'orders' as NavItem },
    { title: 'Registered Users', value: kpis.totalUsers, icon: Users, nav: 'users' as NavItem },
    { title: 'Total Products', value: kpis.totalProducts, icon: Package, nav: 'products' as NavItem },
    { title: 'Low Stock Items', value: kpis.lowStockProducts, icon: AlertTriangle, nav: 'stock' as NavItem },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Analytics</h1>
        <p className="mt-1 text-sm text-[#8A8578]">Real-time insights from your store data.</p>
      </div>

      {/* KPI Cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map(k => (
          <Card
            key={k.title}
            className={`border-[rgba(201,168,76,0.1)] bg-[#141414] py-4 ${k.nav ? 'cursor-pointer transition-colors hover:border-[#B8860B]/40' : ''}`}
            onClick={() => { if (k.nav) onNavigate(k.nav) }}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-[#8A8578]">{k.title}</CardTitle>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DAA520]/20">
                <k.icon className="h-4 w-4 text-[#B8860B]" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F5F0E8]">{k.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Monthly Revenue + Orders Trend */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Monthly Revenue</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#8A8578' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#8A8578' }} tickLine={false} axisLine={false} tickFormatter={v => fmt(v)} />
                  <Tooltip formatter={(v: any) => [fmt(v), 'Revenue']} />
                  <Bar dataKey="revenue" fill="#B8860B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Orders Trend (Last 7 Days)</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ordersTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8A8578' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#8A8578' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#B8860B" strokeWidth={2.5} dot={{ fill: '#B8860B', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily New Users + Category Distribution */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Daily New Users (Last 7 Days)</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyUsersData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,168,76,0.08)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8A8578' }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#8A8578' }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="users" fill="#DAA520" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">User Gender Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={genderData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="count" nameKey="gender" stroke="none">
                    {genderData.map((_: any, i: number) => <Cell key={i} fill={['#B8860B', '#DAA520', '#6B6558'][i % 3]} />)}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any, p: any) => [v, p.payload.gender]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {genderData.map((g: any) => (
                <div key={g.gender} className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: g.gender === 'Male' ? '#B8860B' : g.gender === 'Female' ? '#DAA520' : '#6B6558' }} />
                  <span className="text-xs text-[#8A8578]">{g.gender} <span className="font-medium text-[#8A8578]">{g.count} ({g.percentage}%)</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Product Interest + Order Status */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Product Interest (by Orders)</CardTitle></CardHeader>
          <CardContent>
            {productInterest.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B6558]">No order data yet.</p>
            ) : (
              <div className="space-y-3">
                {productInterest.map((p: any) => {
                  const max = productInterest[0].count
                  return (
                    <div key={p.name}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="truncate font-medium text-[#F5F0E8] max-w-[70%]">{p.name}</span>
                        <span className="text-[#8A8578]">{p.count} sold</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#1E1E1E]">
                        <div className="h-2 rounded-full bg-[#B8860B]" style={{ width: `${(p.count / max) * 100}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Order Status Breakdown</CardTitle></CardHeader>
          <CardContent>
            {orderStatusData.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B6558]">No orders yet.</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={orderStatusData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="count" nameKey="status" stroke="none">
                      {orderStatusData.map((s: any) => <Cell key={s.status} fill={STATUS_COLORS[s.status] || '#9CA3AF'} />)}
                    </Pie>
                    <Tooltip formatter={(v: any, n: any, p: any) => [v, p.payload.status]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap justify-center gap-3">
                  {orderStatusData.map((s: any) => (
                    <div key={s.status} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] || '#9CA3AF' }} />
                      <span className="text-xs capitalize text-[#8A8578]">{s.status} <span className="font-medium text-[#8A8578]">{s.count}</span></span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Product Gender Distribution + Sales by Gender */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Products by Gender</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value" stroke="none">
                    {categoryData.map((_: any, i: number) => <Cell key={i} fill={['#B8860B', '#DAA520'][i % 2]} />)}
                  </Pie>
                  <Tooltip formatter={(v: any, n: any, p: any) => [`${v}%`, p.payload.name]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {categoryData.map((c: any, i: number) => (
                <div key={c.name} className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ['#B8860B', '#DAA520'][i % 2] }} />
                  <span className="text-xs text-[#8A8578]">{c.name} <span className="font-medium text-[#8A8578]">{c.value}%</span></span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Sales by Gender</CardTitle></CardHeader>
          <CardContent>
            {salesByGender.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B6558]">No sales yet.</p>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={salesByGender} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="count" nameKey="category" stroke="none">
                        {salesByGender.map((_: any, i: number) => <Cell key={i} fill={['#B8860B', '#DAA520'][i % 2]} />)}
                      </Pie>
                      <Tooltip formatter={(v: any, n: any, p: any) => [v, p.payload.category]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  {salesByGender.map((s: any, i: number) => (
                    <div key={s.category} className="flex items-center gap-1.5">
                      <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ['#B8860B', '#DAA520'][i % 2] }} />
                      <span className="text-xs text-[#8A8578]">{s.category} <span className="font-medium text-[#8A8578]">{s.count} units ({s.percentage}%)</span></span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Device Distribution */}
      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {['mobile', 'tablet', 'desktop'].map(type => {
          const d = deviceData?.find((x: any) => x.deviceType === type) || { count: 0, percentage: 0 }
          const icons: Record<string, any> = { mobile: 'Smartphone', tablet: 'Tablet', desktop: 'Monitor' }
          const Icon = icons[type]
          return (
            <Card key={type} className="border-[rgba(201,168,76,0.1)] bg-[#141414] py-4">
              <CardHeader className="flex flex-row items-center justify-between pb-0">
                <CardTitle className="text-xs font-medium uppercase tracking-wider text-[#8A8578] capitalize">{type}</CardTitle>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#DAA520]/20">
                  <svg className="h-4 w-4 text-[#B8860B]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    {type === 'mobile' && <><rect x="5" y="2" width="14" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></>}
                    {type === 'tablet' && <><rect x="4" y="2" width="16" height="20" rx="2" /><line x1="12" y1="18" x2="12.01" y2="18" /></>}
                    {type === 'desktop' && <><rect x="2" y="3" width="20" height="14" rx="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></>}
                  </svg>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-[#F5F0E8]">{d.count}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Trending Categories + Stock Alerts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Trending Categories</CardTitle></CardHeader>
          <CardContent>
            {trendingCategories.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B6558]">No order data yet.</p>
            ) : (
              <div className="space-y-3">
                {trendingCategories.map((c: any) => {
                  const max = trendingCategories[0].count
                  return (
                    <div key={c.name}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-[#F5F0E8]">{c.name}</span>
                        <span className="text-[#8A8578]">{c.count} units sold</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#1E1E1E]">
                        <div className="h-2 rounded-full bg-[#B8860B]" style={{ width: `${(c.count / max) * 100}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
          <CardHeader><CardTitle className="text-base font-semibold">Stock Alerts</CardTitle></CardHeader>
          <CardContent className="p-0">
            {stockAlerts.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B6558]">All products well stocked.</p>
            ) : (
              <div className="divide-y divide-border">
                {stockAlerts.map((p: any) => (
                  <div key={p.id} className="flex items-center gap-3 px-6 py-3">
                    {p.imageFront || p.image ? (
                      <img src={p.imageFront || p.image} alt={p.name} className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1E1E1E] flex-shrink-0">
                        <Package className="h-5 w-5 text-[#6B6558]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#F5F0E8]">{p.name}</p>
                      <p className="text-xs text-[#6B6558]">{p.category}</p>
                    </div>
                    <Badge variant="outline" className={`text-xs ${p.quantity === 0 ? 'border-red-500/30 text-red-400' : 'border-yellow-500/30 text-yellow-400'}`}>
                      {p.quantity === 0 ? 'Out of Stock' : `${p.quantity} left`}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// â”€â”€ Settings Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€


// ---- Stock Panel ----------------------------------------------------

const STOCK_TABS = ['all', 'out', 'low', 'fine'] as const

function StockPanel() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'all' | 'out' | 'low' | 'fine'>('all')

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/products')
      const data = await res.json().catch(() => ([]))
      setProducts(Array.isArray(data) ? data : [])
    } catch {} finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const out = products.filter(p => (p.quantity ?? 0) === 0)
  const low = products.filter(p => { const q = p.quantity ?? 0; return q > 0 && q <= 5 })
  const fine = products.filter(p => (p.quantity ?? 0) > 5)

  const filtered = tab === 'all' ? products : tab === 'out' ? out : tab === 'low' ? low : fine

  const counts = { all: products.length, out: out.length, low: low.length, fine: fine.length }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Stock Management</h1>
          <p className="mt-1 text-sm text-[#8A8578]">
            {counts.all} products · {counts.out} out of stock · {counts.low} low stock · {counts.fine} in stock
          </p>
        </div>
        <button onClick={fetchAll} className="rounded-lg border border-[rgba(201,168,76,0.1)] px-3 py-1.5 text-xs text-[#8A8578] hover:bg-[#1E1E1E] sm:self-start">
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-2">
        {STOCK_TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-all ${
              tab === t
                ? 'bg-[#B8860B] text-white'
                : 'bg-[#141414] border border-[rgba(201,168,76,0.1)] text-[#8A8578] hover:bg-[#1E1E1E]'
            }`}
          >
            {t} ({counts[t]})
          </button>
        ))}
      </div>

      <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-48 items-center justify-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#B8860B] border-t-transparent" />
              <p className="text-sm text-[#6B6558]">Loading stock data...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-[#6B6558]">No products found in this category.</p>
            </div>
          ) : (
            <div className="divide-y divide-[rgba(201,168,76,0.06)]">
              {filtered.map(p => {
                const qty = p.quantity ?? 0
                const status = qty === 0 ? 'out' : qty <= 5 ? 'low' : 'fine'
                const statusColors: Record<string, string> = {
                  out: 'bg-red-500/15 text-red-400 border-red-500/30',
                  low: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
                  fine: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
                }
                const statusLabels: Record<string, string> = {
                  out: 'Out of Stock',
                  low: 'Low Stock',
                  fine: 'In Stock',
                }
                return (
                  <div key={p.id} className="flex items-center gap-4 px-6 py-4">
                    <div className="h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-[#1E1E1E]">
                      {p.imageFront || p.image ? (
                        <img src={p.imageFront || p.image || undefined} alt={p.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[#6B6558] text-xs">N/A</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#F5F0E8]">{p.name}</p>
                      <p className="text-xs text-[#6B6558]">{p.category} · SKU: {p.sku}</p>
                    </div>
                    <div className="w-24 text-center">
                      <span className={`text-sm font-semibold ${qty === 0 ? 'text-red-400' : qty <= 5 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                        {qty}
                      </span>
                    </div>
                    <Badge variant="outline" className={`text-xs ${statusColors[status]}`}>
                      {statusLabels[status]}
                    </Badge>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

const CURRENCIES = [
  { code: 'USD', label: 'USD ($) – US Dollar' },
  { code: 'PKR', label: 'PKR (₨) – Pakistani Rupee' },
]

// ── Users Panel ─────────────────────────────────────────────────────────────

function UsersPanel() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin/users')
      .then(async (r) => {
        const data = await r.json().catch(() => ([]))
        if (!r.ok) throw new Error(data?.error || `Error ${r.status}`)
        setUsers(Array.isArray(data) ? data : data?.users ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Users</h1>
        <p className="mt-1 text-sm text-[#8A8578]">{users.length} registered users</p>
      </div>
      <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414]">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-[#6B6558]">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-[#6B6558]">No users found.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-[rgba(201,168,76,0.1)] hover:bg-transparent">
                  <TableHead className="text-[#8A8578]">User</TableHead>
                  <TableHead className="text-[#8A8578]">Email</TableHead>
                  <TableHead className="text-[#8A8578]">Phone</TableHead>
                  <TableHead className="text-[#8A8578]">Role</TableHead>
                  <TableHead className="text-[#8A8578]">Verified</TableHead>
                  <TableHead className="text-[#8A8578]">Orders</TableHead>
                  <TableHead className="text-[#8A8578]">Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user.id} className="border-[rgba(201,168,76,0.1)] hover:bg-[#1E1E1E]">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DAA520]/20 text-sm font-bold text-[#B8860B]">
                          {(user.name || user.email)[0].toUpperCase()}
                        </div>
                        <span className="font-medium text-[#F5F0E8]">{user.name || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-[#8A8578]">{user.email}</TableCell>
                    <TableCell className="text-sm text-[#8A8578]">{user.phone || '—'}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-xs capitalize ${user.role === 'admin' ? 'border-[#B8860B]/30 text-[#B8860B]' : 'border-[rgba(201,168,76,0.15)] text-[#8A8578]'}`}>
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {user.verified ? (
                        <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs">Verified</Badge>
                      ) : (
                        <Badge variant="outline" className="border-red-500/20 text-xs text-red-400">Unverified</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-[#F5F0E8]">{user._count?.orders ?? 0}</TableCell>
                    <TableCell className="text-sm text-[#8A8578]">
                      {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function FinancePanel() {
  const storeCurrency = useStore((s) => s.currency)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/finance', { cache: 'no-store' })
      if (res.ok) setData(await res.json())
    } catch {} finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#8A8578]">Failed to load finance data</p>
      </div>
    )
  }

  const fmt = (v: number) => formatPrice(v, storeCurrency)
  const { summary, revenueByPayment, dailyRevenue, monthlyRevenue, revenueByProduct } = data

  const kpiCards = [
    { title: 'Total Revenue', value: fmt(summary.totalRevenue), icon: DollarSign, color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/20' },
    { title: 'Completed Orders', value: summary.totalOrders, icon: ShoppingCart, color: 'from-blue-500/20 to-blue-600/10 border-blue-500/20' },
    { title: 'Avg Order Value', value: fmt(summary.averageOrderValue), icon: DollarSign, color: 'from-purple-500/20 to-purple-600/10 border-purple-500/20' },
    { title: 'Items Sold', value: summary.totalItemsSold, icon: Package, color: 'from-amber-500/20 to-amber-600/10 border-amber-500/20' },
    { title: 'Pending Revenue', value: fmt(summary.pendingRevenue), icon: AlertTriangle, color: 'from-orange-500/20 to-orange-600/10 border-orange-500/20' },
    { title: 'Shipping Collected', value: fmt(summary.totalShipping), icon: Landmark, color: 'from-sky-500/20 to-sky-600/10 border-sky-500/20' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-[family-name:var(--font-playfair)] text-xl font-bold gold-text sm:text-2xl">Finance</h1>
        <button
          onClick={load}
          className="rounded-lg border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold transition-all hover:bg-gold/20"
        >
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((kpi) => (
          <Card key={kpi.title} className={`border bg-gradient-to-br ${kpi.color}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#8A8578]">{kpi.title}</p>
                <kpi.icon className="h-4 w-4 text-gold/60" />
              </div>
              <p className="mt-2 text-lg font-bold text-[#F5F0E8]">{kpi.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Revenue */}
        <Card className="border-gold/10 bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-[#F5F0E8]">Daily Revenue (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" tick={{ fill: '#8A8578', fontSize: 11 }} tickFormatter={(v: string) => v.slice(5)} />
                  <YAxis tick={{ fill: '#8A8578', fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null
                      return (
                        <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 shadow-xl">
                          <p className="text-xs text-[#8A8578]">{label}</p>
                          <p className="text-sm font-semibold text-[#F5F0E8]">{fmt(Number(payload[0].value))}</p>
                          <p className="text-[10px] text-[#6B6558]">{payload[1]?.value || 0} orders</p>
                        </div>
                      )
                    }}
                  />
                  <Bar dataKey="revenue" fill="#B8860B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Revenue */}
        <Card className="border-gold/10 bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-[#F5F0E8]">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: '#8A8578', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#8A8578', fontSize: 11 }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload?.length) return null
                      return (
                        <div className="rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2 shadow-xl">
                          <p className="text-xs text-[#8A8578]">{label}</p>
                          <p className="text-sm font-semibold text-[#F5F0E8]">{fmt(Number(payload[0].value))}</p>
                          <p className="text-[10px] text-[#6B6558]">{payload[1]?.value || 0} orders</p>
                        </div>
                      )
                    }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#B8860B" strokeWidth={2} dot={{ fill: '#B8860B', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Revenue by Product */}
        <Card className="border-gold/10 bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-[#F5F0E8]">Revenue by Product</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-[10px] uppercase text-[#8A8578]">Product</TableHead>
                  <TableHead className="text-[10px] uppercase text-[#8A8578] text-right">Qty Sold</TableHead>
                  <TableHead className="text-[10px] uppercase text-[#8A8578] text-right">Revenue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {revenueByProduct.map((p: any, i: number) => (
                  <TableRow key={i} className="border-gold/5">
                    <TableCell className="text-sm text-[#F5F0E8]">{p.name}</TableCell>
                    <TableCell className="text-sm text-[#F5F0E8] text-right">{p.quantity}</TableCell>
                    <TableCell className="text-sm text-gold text-right font-semibold">{fmt(p.revenue)}</TableCell>
                  </TableRow>
                ))}
                {revenueByProduct.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-sm text-[#6B6558] py-8">No completed orders yet</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Revenue by Payment Method */}
        <Card className="border-gold/10 bg-[#141414]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-[#F5F0E8]">Revenue by Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gold/10">
                  <TableHead className="text-[10px] uppercase text-[#8A8578]">Method</TableHead>
                  <TableHead className="text-[10px] uppercase text-[#8A8578] text-right">Revenue</TableHead>
                  <TableHead className="text-[10px] uppercase text-[#8A8578] text-right">Share</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {revenueByPayment.map((p: any, i: number) => {
                  const share = summary.totalRevenue ? ((p.amount / summary.totalRevenue) * 100).toFixed(1) : '0'
                  return (
                    <TableRow key={i} className="border-gold/5">
                      <TableCell className="text-sm text-[#F5F0E8] capitalize">{p.method || 'Unknown'}</TableCell>
                      <TableCell className="text-sm text-gold text-right font-semibold">{fmt(p.amount)}</TableCell>
                      <TableCell className="text-sm text-[#8A8578] text-right">{share}%</TableCell>
                    </TableRow>
                  )
                })}
                {revenueByPayment.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-sm text-[#6B6558] py-8">No payment data yet</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function SettingsPanel() {
  const storeCurrency = useStore((s) => s.currency)
  const setStoreCurrency = useStore((s) => s.setCurrency)
  const avatarUrl = useStore((s) => s.avatarUrl)
  const setAvatarUrl = useStore((s) => s.setAvatarUrl)
  const authUser = useStore((s) => s.user)
  const setAuth = useStore((s) => s.setAuth)
  const [currency, setCurrency] = useState<CurrencyCode>(storeCurrency)
  const [storeMsg, setStoreMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(avatarUrl)
  const [avatarError, setAvatarError] = useState('')

  const [flatRate, setFlatRate] = useState(0)
  const [freeShipping, setFreeShipping] = useState(true)
  const [shippingMsg, setShippingMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [savingShipping, setSavingShipping] = useState(false)

  const [email, setEmail] = useState(authUser?.email ?? '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [savingStore, setSavingStore] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [showCurrentPw, setShowCurrentPw] = useState(false)
  const [showNewPw, setShowNewPw] = useState(false)
  const [showConfirmPw, setShowConfirmPw] = useState(false)

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    setAvatarError('')
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setAvatarError('Image must be under 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => {
      const result = ev.target?.result as string
      setAvatarPreview(result)
      setAvatarUrl(result)
    }
    reader.readAsDataURL(file)
  }

  function handleStoreSave(e: React.FormEvent) {
    e.preventDefault()
    setSavingStore(true)
    setStoreMsg(null)
    setTimeout(() => {
      setStoreCurrency(currency)
      setSavingStore(false)
      setStoreMsg({ type: 'success', text: 'Store settings saved successfully.' })
    }, 800)
  }

  useEffect(() => {
    fetch('/api/shipping').then(r => r.json()).then(d => {
      setFlatRate(d.flatRate || 0)
      setFreeShipping(d.freeShipping ?? true)
    }).catch(() => {})
  }, [])

  function handleShippingSave(e: React.FormEvent) {
    e.preventDefault()
    setSavingShipping(true)
    setShippingMsg(null)
    fetch('/api/shipping', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ flatRate: Number(flatRate), freeShipping }),
    })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(() => { setShippingMsg({ type: 'success', text: 'Shipping settings saved successfully.' }) })
      .catch(() => { setShippingMsg({ type: 'error', text: 'Failed to save shipping settings.' }) })
      .finally(() => setSavingShipping(false))
  }

  async function handleProfileUpdate(e: React.FormEvent) {
    e.preventDefault()
    setProfileMsg(null)
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileMsg({ type: 'error', text: 'Please enter a valid email address.' })
      return
    }
    if (newPassword && !currentPassword) {
      setProfileMsg({ type: 'error', text: 'Please enter your current password.' })
      return
    }
    if (newPassword && newPassword.length < 8) {
      setProfileMsg({ type: 'error', text: 'New password must be at least 8 characters.' })
      return
    }
    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg({ type: 'error', text: 'Passwords do not match.' })
      return
    }
    setSavingProfile(true)
    try {
      const body: Record<string, string> = { currentEmail: authUser!.email, email }
      if (newPassword) {
        body.currentPassword = currentPassword
        body.newPassword = newPassword
      }
      const res = await fetch('/api/admin/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Update failed')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      if (authUser) {
        setAuth({ ...authUser, email })
      }
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' })
    } catch (err: unknown) {
      setProfileMsg({ type: 'error', text: err instanceof Error ? err.message : 'Update failed' })
    } finally {
      setSavingProfile(false)
    }
  }

  const inputCls = 'w-full rounded-lg border border-[rgba(201,168,76,0.1)] bg-[#1E1E1E] px-3 py-2.5 text-sm text-[#F5F0E8] placeholder:text-[#6B6558] focus:outline-none focus:ring-2 focus:ring-gold/30 focus:bg-[#252525] transition-colors'
  const labelCls = 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#8A8578]'

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold text-[#F5F0E8] sm:text-2xl">Settings</h1>
        <p className="mt-1 text-sm text-[#8A8578]">Manage your store configuration and admin account.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Store Settings */}
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414] shadow-sm">
          <CardHeader className="border-b border-[rgba(201,168,76,0.1)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DAA520]/15">
                <Settings className="h-4 w-4 text-[#B8860B]" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-[#F5F0E8]">Store Settings</CardTitle>
                <p className="text-xs text-[#6B6558] mt-0.5">Configure your store preferences</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleStoreSave} className="space-y-5">
              <div>
                <label className={labelCls}>Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className={inputCls}
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
                <p className="mt-1.5 text-xs text-[#6B6558]">This currency will be displayed across your storefront.</p>
              </div>

              {storeMsg && (
                <div className={`rounded-lg px-3 py-2.5 text-xs font-medium ${
                  storeMsg.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {storeMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={savingStore}
                className="w-full rounded-lg bg-[#B8860B] py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {savingStore ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </CardContent>
        </Card>

        {/* Shipping Settings */}
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414] shadow-sm">
          <CardHeader className="border-b border-[rgba(201,168,76,0.1)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DAA520]/15">
                <Truck className="h-4 w-4 text-[#B8860B]" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-[#F5F0E8]">Shipping Settings</CardTitle>
                <p className="text-xs text-[#6B6558] mt-0.5">Configure shipping charges for orders</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleShippingSave} className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <label className={labelCls}>Free Shipping</label>
                  <p className="text-xs text-[#6B6558]">Enable free shipping for all orders</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFreeShipping(!freeShipping)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${freeShipping ? 'bg-gold' : 'bg-[#333]'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${freeShipping ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>

              {!freeShipping && (
                <div>
                  <label className={labelCls}>Flat Rate Shipping (PKR)</label>
                  <input
                    type="number"
                    value={flatRate}
                    onChange={(e) => setFlatRate(Number(e.target.value))}
                    className={inputCls}
                    min={0}
                    placeholder="e.g. 250"
                  />
                  <p className="mt-1.5 text-xs text-[#6B6558]">Fixed shipping charge applied to every order</p>
                </div>
              )}

              {shippingMsg && (
                <div className={`rounded-lg px-3 py-2.5 text-xs font-medium ${
                  shippingMsg.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {shippingMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={savingShipping}
                className="w-full rounded-lg bg-[#B8860B] py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {savingShipping ? 'Saving...' : 'Save Shipping'}
              </button>
            </form>
          </CardContent>
        </Card>

        {/* Admin Profile */}
        <Card className="border-[rgba(201,168,76,0.1)] bg-[#141414] shadow-sm">
          <CardHeader className="border-b border-[rgba(201,168,76,0.1)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#DAA520]/15">
                <Users className="h-4 w-4 text-[#B8860B]" />
              </div>
              <div>
                <CardTitle className="text-base font-semibold text-[#F5F0E8]">Admin Profile</CardTitle>
                <p className="text-xs text-[#6B6558] mt-0.5">Update your account credentials</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleProfileUpdate} className="space-y-4">
              {/* profile settings */}
              
              <div>
                <label className={labelCls}>Admin Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                  placeholder="admin@example.com"
                />
              </div>

              <div className="border-t border-[rgba(201,168,76,0.1)] pt-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#6B6558]">Change Password</p>
                <div className="space-y-3">
                  <div>
                    <label className={labelCls}>Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPw ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className={inputCls + ' pr-10'}
                        placeholder="Enter current password"
                      />
                      <button type="button" onClick={() => setShowCurrentPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6558] hover:text-[#8A8578]">
                        {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPw ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className={inputCls + ' pr-10'}
                        placeholder="Min. 8 characters"
                      />
                      <button type="button" onClick={() => setShowNewPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6558] hover:text-[#8A8578]">
                        {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Confirm New Password</label>
                    <div className="relative">
                      <input
                        type={showConfirmPw ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className={inputCls + ' pr-10'}
                        placeholder="Re-enter new password"
                      />
                      <button type="button" onClick={() => setShowConfirmPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6558] hover:text-[#8A8578]">
                        {showConfirmPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {profileMsg && (
                <div className={`rounded-lg px-3 py-2.5 text-xs font-medium ${
                  profileMsg.type === 'success'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {profileMsg.text}
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full rounded-lg bg-[#B8860B] py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {savingProfile ? 'Updating...' : 'Update Profile'}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// â”€â”€ Main Component â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function AdminDashboard() {
  const { isAdmin, navigateTo, setAuth } = useStore()
  const [activeNav, setActiveNav] = useState<NavItem>('dashboard')
  const [mounted, setMounted] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showBell, setShowBell] = useState(false)
  const [bellLoading, setBellLoading] = useState(false)
  const [bellItems, setBellItems] = useState<{ id: string; title: string; subtitle: string; time: string; type: string }[]>([])

  const getReadIds = useCallback((): string[] => {
    try {
      return JSON.parse(localStorage.getItem('admin_read_notifications') || '[]')
    } catch { return [] }
  }, [])

  const loadBell = useCallback(async () => {
    setBellLoading(true)
    try {
      const res = await fetch('/api/admin/notifications', { cache: 'no-store' })
      if (!res.ok) return
      const data = await res.json()
      const readIds = getReadIds()
      const items = (data.notifications || [])
        .map((n: any) => ({
          id: n.id,
          title: n.title,
          subtitle: n.subtitle,
          time: n.createdAt,
          type: n.type,
        }))
        .filter((n: { id: string }) => !readIds.includes(n.id))
      setBellItems(items)
    } catch {} finally {
      setBellLoading(false)
    }
  }, [getReadIds])

  const markAllRead = useCallback(() => {
    const currentIds = bellItems.map((n) => n.id)
    const existing = getReadIds()
    const merged = [...new Set([...existing, ...currentIds])]
    localStorage.setItem('admin_read_notifications', JSON.stringify(merged))
    setBellItems([])
  }, [bellItems, getReadIds])

  useEffect(() => {
    setMounted(true)
    loadBell()
  }, [loadBell])

  if (mounted && !isAdmin()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-md text-center p-8">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Admin Access Required</h2>
          <p className="text-[#8A8578] mb-6">Sign in with an admin account to access this panel.</p>
          <button
            onClick={() => window.location.href = '/'}
            className="rounded-lg bg-[#B8860B] px-6 py-2.5 text-sm font-medium text-white hover:opacity-80"
          >
            Back to Store
          </button>
        </div>
      </div>
    )
  }

  const renderPanel = () => {
    switch (activeNav) {
      case 'dashboard': return <DashboardPanel />
      case 'products': return <ProductsPanel />
      case 'orders': return <OrdersPanel />
      case 'users': return <UsersPanel />
      case 'analytics': return <AnalyticsPanel onNavigate={setActiveNav} />
      case 'stock': return <StockPanel />
      case 'finance': return <FinancePanel />
      case 'settings': return <SettingsPanel />
    }
  }

  return (
    <div className="flex min-h-screen w-full bg-[#0A0A0A] text-[#F5F0E8]">
      {/* Mobile top bar */}
      <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-white/10 bg-[#141414] px-4 lg:hidden">
        <button
          onClick={() => { setShowBell(false); setSidebarOpen(true) }}
          aria-label="Open menu"
          className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20">
            <span className="text-xs font-bold text-white">E</span>
          </div>
          <span className="text-sm font-bold tracking-tight text-white">EXC Perfumes</span>
        </div>
        <button
          onClick={() => {
            if (!showBell) loadBell()
            setShowBell(v => !v)
          }}
          className="relative rounded-lg p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          {bellItems.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {bellItems.length > 99 ? '99+' : bellItems.length}
            </span>
          )}
        </button>
      </header>

      {/* Mobile bell dropdown (anchored to top bar) */}
      {showBell && (
        <>
          <div className="fixed inset-0 z-40 lg:hidden" onClick={() => setShowBell(false)} />
          <div className="fixed left-3 right-3 top-16 z-50 max-w-80 overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-2xl shadow-black/50 lg:hidden">
            <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B8860B]/15">
                  <Bell className="h-4 w-4 text-[#B8860B]" />
                </div>
                <span className="text-sm font-semibold text-[#F5F0E8]">Notifications</span>
              </div>
              <div className="flex items-center gap-2">
                {bellItems.length > 0 && (
                  <button
                    onClick={markAllRead}
                    className="rounded-lg bg-[#B8860B]/15 px-3 py-1.5 text-[11px] font-semibold text-[#B8860B]"
                  >
                    Mark as Read
                  </button>
                )}
                <button
                  onClick={loadBell}
                  disabled={bellLoading}
                  className="rounded-lg bg-white/5 p-1.5 text-[#8A8578] hover:bg-white/10 disabled:opacity-50"
                >
                  <svg className={`h-3.5 w-3.5 ${bellLoading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {bellLoading && bellItems.length === 0 ? (
                <div>
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start gap-3 border-b border-white/5 px-5 py-4">
                      <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-white/5" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-40 animate-pulse rounded bg-white/5" />
                        <div className="h-2.5 w-28 animate-pulse rounded bg-white/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : bellItems.length === 0 ? (
                <div className="flex flex-col items-center py-8">
                  <p className="text-sm font-medium text-[#8A8578]">All caught up!</p>
                  <p className="mt-1 text-xs text-[#6B6558]">No new notifications</p>
                </div>
              ) : (
                bellItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3.5 border-b border-white/5 px-5 py-3.5 last:border-0">
                    <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      item.type === 'order' ? 'bg-amber-500/10 text-amber-400'
                        : item.type === 'stock' ? 'bg-red-500/10 text-red-400'
                        : 'bg-purple-500/10 text-purple-400'
                    }`}>
                      {item.type === 'order' ? (
                        <ShoppingCart className="h-4 w-4" />
                      ) : item.type === 'stock' ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Users className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[#F5F0E8] leading-snug">{item.title}</p>
                      <p className="mt-0.5 text-[11px] text-[#8A8578] leading-snug truncate">{item.subtitle}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Sidebar backdrop (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw] flex-col border-r border-gold/30 bg-gradient-to-b from-[#B8860B] to-[#8B6508] transition-transform duration-300 ease-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/20 px-4 sm:px-6">
          <div className="relative">
            <button
              onClick={() => {
                if (!showBell) loadBell()
                setShowBell(v => !v)
              }}
              className="relative flex items-center justify-center rounded-lg p-2 text-white/70 transition-all duration-200 hover:bg-white/15 hover:text-white"
            >
              <Bell className="h-5 w-5" />
              {bellItems.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white shadow-lg shadow-red-500/30">
                  {bellItems.length > 99 ? '99+' : bellItems.length}
                </span>
              )}
            </button>

            {showBell && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowBell(false)} />
                <div className="absolute left-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-white/10 bg-[#141414] shadow-2xl shadow-black/50">
                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B8860B]/15">
                        <Bell className="h-4 w-4 text-[#B8860B]" />
                      </div>
                      <span className="text-sm font-semibold text-[#F5F0E8]">Notifications</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {bellItems.length > 0 && (
                        <button
                          onClick={markAllRead}
                          className="rounded-lg bg-[#B8860B]/15 px-3 py-1.5 text-[11px] font-semibold text-[#B8860B] transition-colors hover:bg-[#B8860B]/25"
                        >
                          Mark as Read
                        </button>
                      )}
                      <button
                        onClick={loadBell}
                        disabled={bellLoading}
                        className="rounded-lg bg-white/5 p-1.5 text-[#8A8578] transition-colors hover:bg-white/10 hover:text-[#F5F0E8] disabled:opacity-50"
                      >
                        <svg className={`h-3.5 w-3.5 ${bellLoading ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 12a9 9 0 11-6.219-8.56" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="max-h-80 overflow-y-auto">
                    {bellLoading && bellItems.length === 0 ? (
                      <div className="space-y-0">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="flex items-start gap-3 border-b border-white/5 px-5 py-4">
                            <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-white/5" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3 w-40 animate-pulse rounded bg-white/5" />
                              <div className="h-2.5 w-28 animate-pulse rounded bg-white/5" />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : bellItems.length === 0 ? (
                      <div className="flex flex-col items-center py-10">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5">
                          <Bell className="h-6 w-6 text-[#6B6558]" />
                        </div>
                        <p className="mt-3 text-sm font-medium text-[#8A8578]">All caught up!</p>
                        <p className="mt-1 text-xs text-[#6B6558]">No new notifications</p>
                      </div>
                    ) : (
                      bellItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start gap-3.5 border-b border-white/5 px-5 py-3.5 last:border-0"
                        >
                          {/* Type indicator */}
                          <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            item.type === 'order' ? 'bg-amber-500/10 text-amber-400'
                              : item.type === 'stock' ? 'bg-red-500/10 text-red-400'
                              : 'bg-purple-500/10 text-purple-400'
                          }`}>
                            {item.type === 'order' ? (
                              <ShoppingCart className="h-4 w-4" />
                            ) : item.type === 'stock' ? (
                              <AlertTriangle className="h-4 w-4" />
                            ) : (
                              <Users className="h-4 w-4" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-medium text-[#F5F0E8] leading-snug">{item.title}</p>
                            <p className="mt-0.5 text-[11px] text-[#8A8578] leading-snug truncate">{item.subtitle}</p>
                            <p className="mt-1.5 text-[10px] text-[#6B6558]">
                              {(() => {
                                const diff = Date.now() - new Date(item.time).getTime()
                                if (diff < 60000) return 'Just now'
                                if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
                                if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
                                return `${Math.floor(diff / 86400000)}d ago`
                              })()}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                </div>
              </>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
              <span className="text-sm font-bold text-white">E</span>
            </div>
            <span className="text-lg font-bold tracking-tight text-white">EXC Perfumes</span>
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close menu"
              className="ml-1 rounded-lg p-1.5 text-white/70 hover:bg-white/15 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const isActive = activeNav === item.id
            return (
              <button
                key={item.id}
                onClick={() => { setActiveNav(item.id); setShowBell(false); setSidebarOpen(false) }}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-white/25 text-white shadow-sm'
                    : 'text-white/70 hover:bg-white/15 hover:text-white'
                }`}
              >
                <item.icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-white/70'}`} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/20 px-3 py-4">
          <button
            onClick={() => { setAuth(null); window.location.href = '/' }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-all duration-200 hover:bg-white/15 hover:text-white"
          >
            <LogOut className="h-4 w-4 text-white/70" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <main className="min-w-0 flex-1 px-3 pb-6 pt-[4.5rem] sm:px-6 lg:ml-64 lg:pt-6">
        {renderPanel()}
      </main>
    </div>
  )
}
