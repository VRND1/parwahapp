'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth, signOut } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '@/app/components/dashboard/Sidebar'
import { Header } from '@/app/components/dashboard/Header'
import {
    Package,
    Plus,
    Search,
    Loader2,
    Edit2,
    Filter,
    X,
    CheckCircle,
    AlertCircle,
    Box,
    Trash2,
    ChevronDown
} from 'lucide-react'

// ─── Interfaces ────────────────────────────────────────────────────────────
interface Product {
    id: string
    sku: string
    product_name: string
    category_id: string
    mrp: number
    gst_percent: number
    is_active: boolean
    category: { name: string, gst_percent: number } | null
}

interface Category {
    id: string
    name: string
    product_subcategories?: { id: string, name: string }[]
}

interface UOM {
    id: string
    code: string
    name: string
}

interface ConversionRow {
    tempId: string // internal UI ID for keying
    fromUomId: string
    toUomId: string
    multiplier: string
}

// ─── Component ─────────────────────────────────────────────────────────────
export default function ManageProductsPage() {
    const { user, profile } = useAuth()
    const router = useRouter()
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // List Data
    const [products, setProducts] = useState<Product[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    // Grouping — single-select: only one category open at a time
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)

    // Dialogs
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [creating, setCreating] = useState(false)
    const [createError, setCreateError] = useState<string | null>(null)
    const [createSuccess, setCreateSuccess] = useState<string | null>(null)

    // Delete Dialog
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [productToDelete, setProductToDelete] = useState<Product | null>(null)
    const [isDeleting, setIsDeleting] = useState(false)

    // Form Dropdowns
    const [categories, setCategories] = useState<Category[]>([])
    const [uoms, setUoms] = useState<UOM[]>([])

    // Form Fields
    const [formCategoryId, setFormCategoryId] = useState('')
    const [formSubcategoryId, setFormSubcategoryId] = useState('')
    const [formSku, setFormSku] = useState('')
    const [formName, setFormName] = useState('')
    const [formMrp, setFormMrp] = useState('')
    const [formBasePrice, setFormBasePrice] = useState('')
    const [formBaseUomId, setFormBaseUomId] = useState('')
    const [formPriceUomId, setFormPriceUomId] = useState('')  // Which UOM the prices are entered per

    // Level prices
    const [levelPrices, setLevelPrices] = useState<Record<string, string>>({
        cf: '',
        ss: '',
        dbr: '',
        retailer: ''
    })

    // Conversion Rows
    const [conversionRows, setConversionRows] = useState<ConversionRow[]>([])

    useEffect(() => {
        if (user) {
            fetchProducts()
            fetchDropdowns()
        }
    }, [user])

    const fetchProducts = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase!
                .from('products')
                .select(`
                    *,
                    category:category_id (name, gst_percent)
                `)
                .order('created_at', { ascending: false })

            if (error) throw error
            setProducts(data || [])

            if (data) {
                // Categories start collapsed — user clicks a pill to expand
            }
        } catch (error) {
            console.error('Error fetching products:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchDropdowns = async () => {
        const { data: catData } = await supabase!.from('product_categories').select('id, name, product_subcategories(id, name)').order('name')
        setCategories(catData || [])

        const { data: uomData } = await supabase!.from('uoms').select('id, code, name').order('code')
        setUoms(uomData || [])
    }

    // ─── Convertion Utils ──────────────────────────────────────────────────
    const addConversionRow = () => {
        setConversionRows([
            ...conversionRows,
            { tempId: Math.random().toString(36), fromUomId: '', toUomId: formBaseUomId, multiplier: '' }
        ])
    }

    const removeConversionRow = (tempId: string) => {
        setConversionRows(conversionRows.filter(r => r.tempId !== tempId))
    }

    const updateConversionRow = (tempId: string, field: keyof ConversionRow, value: string) => {
        setConversionRows(conversionRows.map(r =>
            r.tempId === tempId ? { ...r, [field]: value } : r
        ))
    }

    // ─── Create Logic ────────────────────────────────────────────────────── 
    const handleCreateProduct = async () => {
        // Validate
        if (!formCategoryId || !formSku || !formName || !formBaseUomId) {
            setCreateError('Please fill in all required fields (Category, SKU, Name, Base UOM)')
            return
        }

        // Validate Conversion Rows
        for (const row of conversionRows) {
            if (!row.fromUomId || !row.toUomId || !row.multiplier) {
                setCreateError('Please complete all conversion rows or remove empty ones.')
                return
            }
            if (row.fromUomId === row.toUomId) {
                setCreateError('FROM UOM and TO UOM cannot be the same.')
                return
            }
        }

        setCreating(true)
        setCreateError(null)

        try {
            // Step A: Insert Product
            const { data: prodData, error: prodError } = await supabase!
                .from('products')
                .insert({
                    category_id: formCategoryId,
                    subcategory_id: formSubcategoryId || null,
                    sku: formSku.toUpperCase(),
                    product_name: formName,
                    mrp: parseFloat(formMrp) || 0,
                    base_uom_id: formBaseUomId,
                    is_active: true
                })
                .select()
                .single()

            if (prodError) throw prodError
            const newProduct = prodData

            // Step B: Set Price List Item (Universal)
            const { data: plData } = await supabase!.from('price_lists').select('id').ilike('name', '%Universal%').limit(1)

            if (plData && plData.length > 0) {
                const plId = plData[0].id
                const basePrice = parseFloat(formBasePrice) || 0

                if (basePrice > 0) {
                    // Use the explicit Price UOM selected by the user.
                    // Falls back to PCS UOM if not selected.
                    const priceUomId = formPriceUomId || formBaseUomId;

                    const { data: pliData, error: pliError } = await supabase!.from('price_list_items').insert({
                        price_list_id: plId,
                        product_id: newProduct.id,
                        price_uom_id: priceUomId,
                        base_price: basePrice
                    }).select().single()

                    if (pliError) {
                        console.error('Error creating price list item:', pliError)
                    } else if (pliData) {
                        // Step B.2: Set Customer Level Prices
                        const levelsToInsert = []
                        for (const [level, priceStr] of Object.entries(levelPrices)) {
                            const price = parseFloat(priceStr)
                            if (price > 0) {
                                levelsToInsert.push({
                                    price_list_item_id: pliData.id,
                                    customer_level: level,
                                    landed_price: price
                                })
                            }
                        }

                        if (levelsToInsert.length > 0) {
                            await supabase!.from('price_list_item_levels').insert(levelsToInsert)
                        }
                    }
                }
            }

            // Step C: Set UOM Conversions (Multiple Rows)
            if (conversionRows.length > 0) {
                const conversionsToInsert = conversionRows.map(row => ({
                    product_id: newProduct.id,
                    from_uom_id: row.fromUomId,
                    to_uom_id: row.toUomId,
                    multiplier: parseFloat(row.multiplier),
                    conversion_factor: parseFloat(row.multiplier)
                }))

                const { error: convError } = await supabase!
                    .from('product_uom_conversions')
                    .insert(conversionsToInsert)

                if (convError) {
                    console.error('Error inserting conversions:', convError)
                    // We don't stop success here, but log it. Product is created.
                }
            }

            // Success
            setCreateSuccess(`Product "${newProduct.product_name}" created!`)
            fetchProducts()

            // Reset Form (delayed)
            setTimeout(() => {
                closeCreateModal()
            }, 1500)

        } catch (error: any) {
            console.error('Create error:', error)
            setCreateError(error.message || 'Failed to create product')
        } finally {
            setCreating(false)
        }
    }

    const openCreateModal = () => {
        setCreateError(null)
        setCreateSuccess(null)
        // Defaults
        setFormCategoryId('')
        setFormSubcategoryId('')
        setFormSku('')
        setFormName('')
        setFormMrp('')
        setFormBasePrice('')
        setLevelPrices({ cf: '', ss: '', dbr: '', retailer: '' })
        setConversionRows([])

        // Auto-select PCS if available
        const pcs = uoms.find(u => u.code === 'PCS')
        if (pcs) setFormBaseUomId(pcs.id)

        setIsCreateModalOpen(true)
    }

    const closeCreateModal = () => {
        setIsCreateModalOpen(false)
    }

    // ─── Delete Logic ──────────────────────────────────────────────────────
    const openDeleteModal = (product: Product) => {
        setProductToDelete(product)
        setIsDeleteModalOpen(true)
    }

    const closeDeleteModal = () => {
        setIsDeleteModalOpen(false)
        setProductToDelete(null)
    }

    const handleDeleteProduct = async () => {
        if (!productToDelete) return

        setIsDeleting(true)
        try {
            const { error } = await supabase!
                .from('products')
                .delete()
                .eq('id', productToDelete.id)

            if (error) throw error

            // Success
            setProducts(products.filter(p => p.id !== productToDelete.id))
            closeDeleteModal()
        } catch (error: any) {
            console.error('Error deleting product:', error)
            alert('Failed to delete product: ' + error.message)
        } finally {
            setIsDeleting(false)
        }
    }

    const filteredProducts = products.filter(p =>
        p.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const groupedProducts = useMemo(() => {
        const groups: Record<string, Product[]> = {}
        const others: Product[] = []

        filteredProducts.forEach(p => {
            if (p.category_id) {
                if (!groups[p.category_id]) groups[p.category_id] = []
                groups[p.category_id].push(p)
            } else {
                others.push(p)
            }
        })

        return { groups, others }
    }, [filteredProducts])

    const toggleCategory = (catId: string) => {
        setSelectedCategoryId(prev => prev === catId ? null : catId)
    }

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-8 w-full">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                <Package className="text-primary-600" />
                                Manage Products
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">
                                Browse and edit product details, pricing, and pack sizes
                            </p>
                        </div>
                        <button
                            onClick={openCreateModal}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <Plus size={18} />
                            Create Product
                        </button>
                    </div>

                    {/* Search & List */}
                    <div className="space-y-6">
                        {/* Search Bar - Extracted to standalone card */}
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                            <div className="relative max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search by name or SKU..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                                <Loader2 className="animate-spin mx-auto mb-2" />
                                Loading products...
                            </div>
                        ) : filteredProducts.length === 0 ? (
                            <div className="bg-white rounded-xl border border-gray-200 p-12 text-center text-gray-500">
                                No products found.
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* Category Pill Buttons */}
                                <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Filter size={14} className="text-gray-400" />
                                        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Categories</span>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {Object.entries(groupedProducts.groups).map(([catId, items]) => {
                                            const categoryName = items[0]?.category?.name || 'Unknown'
                                            const isActive = selectedCategoryId === catId

                                            return (
                                                <button
                                                    key={catId}
                                                    onClick={() => toggleCategory(catId)}
                                                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${isActive
                                                        ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/20 scale-[1.02]'
                                                        : 'bg-gray-50  text-gray-700  border-gray-200  hover:bg-gray-100 :bg-slate-700 hover:border-gray-300 :border-slate-500'
                                                        }`}
                                                >
                                                    {categoryName}
                                                    <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${isActive
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-primary-100  text-primary-700 '
                                                        }`}>
                                                        {items.length}
                                                    </span>
                                                    <ChevronDown size={14} className={`transition-transform duration-200 ${isActive ? 'rotate-180' : ''} ${isActive ? 'text-white/70' : 'text-gray-400'}`} />
                                                </button>
                                            )
                                        })}

                                        {/* Uncategorized pill */}
                                        {groupedProducts.others.length > 0 && (
                                            <button
                                                onClick={() => toggleCategory('__uncategorized__')}
                                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${selectedCategoryId === '__uncategorized__'
                                                    ? 'bg-gray-600 text-white border-gray-600 shadow-md shadow-gray-500/20 scale-[1.02]'
                                                    : 'bg-gray-50  text-gray-500  border-gray-200  hover:bg-gray-100 :bg-slate-700 border-dashed'
                                                    }`}
                                            >
                                                Uncategorized
                                                <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${selectedCategoryId === '__uncategorized__'
                                                    ? 'bg-white/20 text-white'
                                                    : 'bg-gray-200  text-gray-600 '
                                                    }`}>
                                                    {groupedProducts.others.length}
                                                </span>
                                                <ChevronDown size={14} className={`transition-transform duration-200 ${selectedCategoryId === '__uncategorized__' ? 'rotate-180' : ''} ${selectedCategoryId === '__uncategorized__' ? 'text-white/70' : 'text-gray-400'}`} />
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Selected Category Table */}
                                {selectedCategoryId && (() => {
                                    const isUncategorized = selectedCategoryId === '__uncategorized__'
                                    const items = isUncategorized
                                        ? groupedProducts.others
                                        : groupedProducts.groups[selectedCategoryId] || []
                                    const categoryName = isUncategorized
                                        ? 'Uncategorized'
                                        : items[0]?.category?.name || 'Unknown Category'

                                    if (items.length === 0) return null

                                    return (
                                        <div
                                            key={selectedCategoryId}
                                            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300"
                                        >
                                            {/* Category Header */}
                                            <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-1 h-8 rounded-full bg-primary-500"></div>
                                                    <div>
                                                        <h3 className="text-lg font-bold text-gray-900">{categoryName}</h3>
                                                        <p className="text-xs text-gray-500">{items.length} product{items.length !== 1 ? 's' : ''} in this category</p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => setSelectedCategoryId(null)}
                                                    className="p-1.5 hover:bg-gray-100 :bg-slate-700 rounded-lg transition-colors text-gray-400 hover:text-gray-600 :text-gray-200"
                                                >
                                                    <X size={18} />
                                                </button>
                                            </div>

                                            {/* Products Table */}
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left text-sm">
                                                    <thead className="bg-gray-50 text-gray-500 font-medium">
                                                        <tr>
                                                            <th className="px-6 py-3">SKU</th>
                                                            <th className="px-6 py-3">Product Name</th>
                                                            <th className="px-6 py-3 text-right">MRP</th>
                                                            <th className="px-6 py-3 text-center">GST %</th>
                                                            <th className="px-6 py-3 text-center">Status</th>
                                                            <th className="px-6 py-3 text-right">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-200">
                                                        {items.map((product) => (
                                                            <tr key={product.id} className="hover:bg-gray-50 :bg-slate-700/30 transition-colors">
                                                                <td className="px-6 py-4 font-mono text-gray-600">
                                                                    {product.sku}
                                                                </td>
                                                                <td className="px-6 py-4 font-medium text-gray-900">
                                                                    {product.product_name}
                                                                </td>
                                                                <td className="px-6 py-4 text-right font-medium text-gray-900">
                                                                    ₹{product.mrp?.toFixed(2) || '0.00'}
                                                                </td>
                                                                <td className="px-6 py-4 text-center text-gray-600">
                                                                    {product.category?.gst_percent || 18}%
                                                                </td>
                                                                <td className="px-6 py-4 text-center">
                                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.is_active
                                                                        ? 'bg-green-100 text-green-700  '
                                                                        : 'bg-gray-100 text-gray-700  '
                                                                        }`}>
                                                                        {product.is_active ? 'Active' : 'Inactive'}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <Link
                                                                        href={`/catalog/products/${product.id}`}
                                                                        className="inline-flex items-center justify-center p-2 text-primary-600 hover:text-primary-700 hover:bg-primary-50 :bg-primary-900/20 rounded-lg transition-colors"
                                                                        title="Edit Product"
                                                                    >
                                                                        <Edit2 size={18} />
                                                                    </Link>
                                                                    <button
                                                                        onClick={() => openDeleteModal(product)}
                                                                        className="inline-flex items-center justify-center p-2 text-red-600 hover:text-red-700 hover:bg-red-50 :bg-red-900/20 rounded-lg transition-colors ml-2"
                                                                        title="Delete Product"
                                                                    >
                                                                        <Trash2 size={18} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    )
                                })()}

                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* ─── Create Product Modal ──────────────────────────────────────── */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-y-auto max-h-[90vh] animate-in md:scale-95 duration-200">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <Package className="text-primary-600" />
                                Create New Product
                            </h2>
                            <button onClick={closeCreateModal} className="text-gray-400 hover:text-gray-600 :text-gray-200 p-2 hover:bg-gray-100 :bg-slate-700 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6">
                            {/* Messages */}
                            {createError && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                                    <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                                    <div>
                                        <p className="text-red-800 font-medium">Validation Error</p>
                                        <p className="text-red-600 text-sm mt-0.5">{createError}</p>
                                    </div>
                                </div>
                            )}

                            {createSuccess && (
                                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-start gap-3 justify-center text-center">
                                    <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={24} />
                                    <div>
                                        <p className="text-green-800 font-semibold text-lg">Success!</p>
                                        <p className="text-green-600 mt-1">{createSuccess}</p>
                                    </div>
                                </div>
                            )}

                            {!createSuccess && (
                                <div className="space-y-6">
                                    {/* Section 1: Basic Info */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Basic Information</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Category <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    value={formCategoryId}
                                                    onChange={(e) => {
                                                        setFormCategoryId(e.target.value)
                                                        setFormSubcategoryId('') // auto-clear subcategory on category change
                                                    }}
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                >
                                                    <option value="">Select Category</option>
                                                    {categories.map(c => (
                                                        <option key={c.id} value={c.id}>{c.name}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Subcategory */}
                                            {formCategoryId && categories.find(c => c.id === formCategoryId)?.product_subcategories && categories.find(c => c.id === formCategoryId)!.product_subcategories!.length > 0 && (
                                                <div className="md:col-span-2">
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Sub-Category (Optional)
                                                    </label>
                                                    <select
                                                        value={formSubcategoryId}
                                                        onChange={(e) => setFormSubcategoryId(e.target.value)}
                                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                    >
                                                        <option value="">No Subcategory</option>
                                                        {categories.find(c => c.id === formCategoryId)?.product_subcategories?.sort((a, b) => a.name.localeCompare(b.name)).map(sub => (
                                                            <option key={sub.id} value={sub.id}>{sub.name}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )}

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    SKU <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formSku}
                                                    onChange={(e) => setFormSku(e.target.value.toUpperCase())}
                                                    placeholder="e.g. PROD-001"
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none font-mono"
                                                />
                                            </div>
                                            <div className="md:col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Product Name <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={formName}
                                                    onChange={(e) => setFormName(e.target.value)}
                                                    placeholder="e.g. Premium Item 500g"
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Base UOM <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    value={formBaseUomId}
                                                    onChange={(e) => setFormBaseUomId(e.target.value)}
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                >
                                                    <option value="">Select UOM (e.g. PCS)</option>
                                                    {uoms.map(u => (
                                                        <option key={u.id} value={u.id}>{u.code} - {u.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <hr className="border-gray-100" />

                                    {/* Section 2: Pricing */}
                                    <div>
                                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Pricing Configuration</h3>

                                        {/* Base & MRP */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    MRP (₹)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={formMrp}
                                                    onChange={(e) => setFormMrp(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    Base Price (Universal) (₹)
                                                </label>
                                                <input
                                                    type="number"
                                                    value={formBasePrice}
                                                    onChange={(e) => setFormBasePrice(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                                />
                                                <p className="text-xs text-gray-500 mt-1">Fallback price if no level price is found.</p>
                                            </div>
                                        </div>

                                        {/* Price Per UOM */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Price Per (UOM) <span className="text-red-500">*</span>
                                            </label>
                                            <select
                                                value={formPriceUomId}
                                                onChange={(e) => setFormPriceUomId(e.target.value)}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                            >
                                                <option value="">-- Same as Base UOM --</option>
                                                {uoms.map(u => (
                                                    <option key={u.id} value={u.id}>{u.code} ({u.name})</option>
                                                ))}
                                            </select>
                                            <p className="text-xs text-gray-500 mt-1">Which unit are the prices below entered per? (e.g. PCS, JAR, BOX)</p>
                                        </div>

                                        {/* Level Prices */}
                                        <div>
                                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                                Customer Level Prices
                                                {formPriceUomId && <span className="text-primary-600 ml-1">(per {uoms.find(u => u.id === formPriceUomId)?.code || 'unit'})</span>}
                                                {!formPriceUomId && formBaseUomId && <span className="text-primary-600 ml-1">(per {uoms.find(u => u.id === formBaseUomId)?.code || 'unit'})</span>}
                                            </h4>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {['CF', 'SS', 'DISTRIBUTOR', 'RETAILER'].map((label) => {
                                                    const key = label === 'DISTRIBUTOR' ? 'dbr' : label.toLowerCase()
                                                    return (
                                                        <div key={key}>
                                                            <label className="block text-xs font-medium text-gray-500 uppercase mb-1">{label}</label>
                                                            <div className="relative">
                                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                                                                <input
                                                                    type="number"
                                                                    value={levelPrices[key] || ''}
                                                                    onChange={(e) => setLevelPrices({ ...levelPrices, [key]: e.target.value })}
                                                                    className="w-full pl-6 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                                                    placeholder="0.00"
                                                                />
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <hr className="border-gray-100" />

                                    {/* Section 3: Conversions (Pack Sizes) */}
                                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-2">
                                                <Box size={16} /> Conversion Edges
                                            </h3>
                                            <button
                                                type="button"
                                                onClick={addConversionRow}
                                                className="text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-white :bg-slate-700 px-3 py-1.5 rounded-lg border border-primary-200 transition-colors shadow-sm"
                                            >
                                                + Add Row
                                            </button>
                                        </div>

                                        <div className="overflow-x-auto">
                                            {conversionRows.length === 0 ? (
                                                <div className="text-center py-6 text-gray-500 text-sm bg-white rounded-lg border border-dashed border-gray-300">
                                                    No conversions defined. Add a row to define pack sizes (e.g. 1 Carton = 12 PCS)
                                                </div>
                                            ) : (
                                                <table className="w-full text-sm">
                                                    <thead>
                                                        <tr className="text-xs text-gray-500 uppercase tracking-wider text-left">
                                                            <th className="pb-2 w-8">#</th>
                                                            <th className="pb-2 pl-1">From UOM</th>
                                                            <th className="pb-2 pl-1">To UOM</th>
                                                            <th className="pb-2 pl-1 w-24">Multiplier</th>
                                                            <th className="pb-2 w-10 text-right">Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="space-y-2">
                                                        {conversionRows.map((row, idx) => (
                                                            <tr key={row.tempId} className="group">
                                                                <td className="py-1 pr-2 align-middle text-gray-400 font-mono text-xs">{idx + 1}</td>
                                                                <td className="py-1 pr-2 align-middle">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-gray-400 text-xs font-medium">1</span>
                                                                        <select
                                                                            value={row.fromUomId}
                                                                            onChange={(e) => updateConversionRow(row.tempId, 'fromUomId', e.target.value)}
                                                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                                                        >
                                                                            <option value="">From...</option>
                                                                            {uoms.map(u => (
                                                                                <option key={u.id} value={u.id}>{u.code} - {u.name}</option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                </td>
                                                                <td className="py-1 pr-2 align-middle">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="text-gray-400 text-xs font-medium">=</span>
                                                                        <select
                                                                            value={row.toUomId}
                                                                            onChange={(e) => updateConversionRow(row.tempId, 'toUomId', e.target.value)}
                                                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                                                        >
                                                                            <option value="">To...</option>
                                                                            {uoms.map(u => (
                                                                                <option key={u.id} value={u.id}>{u.code} - {u.name}</option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                </td>
                                                                <td className="py-1 pr-2 align-middle">
                                                                    <input
                                                                        type="number"
                                                                        value={row.multiplier}
                                                                        onChange={(e) => updateConversionRow(row.tempId, 'multiplier', e.target.value)}
                                                                        placeholder="Qty"
                                                                        className="w-24 px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm font-mono text-center"
                                                                    />
                                                                </td>
                                                                <td className="py-1 align-middle text-right">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => removeConversionRow(row.tempId)}
                                                                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 :bg-red-900/20 rounded-lg transition-colors"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-3">
                                            Define how different UOMs relate for this product (e.g. 1 CARTON = 12 PCS)
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        {!createSuccess && (
                            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3 sticky bottom-0 z-10">
                                <button
                                    onClick={closeCreateModal}
                                    disabled={creating}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 :bg-slate-700 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateProduct}
                                    disabled={creating}
                                    className="px-6 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg flex items-center gap-2 disabled:opacity-70 shadow-lg shadow-primary-600/20 transition-all transform active:scale-95"
                                >
                                    {creating ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                                    Create Product
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            {/* ─── Delete Confirmation Modal ─────────────────────────────────── */}
            {isDeleteModalOpen && productToDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertCircle size={32} />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mb-2">
                                Delete Product?
                            </h2>
                            <p className="text-gray-500 mb-6">
                                Are you sure you want to delete <span className="font-semibold text-gray-900">"{productToDelete.product_name}"</span>?
                                <br />
                                This action cannot be undone.
                            </p>

                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={closeDeleteModal}
                                    disabled={isDeleting}
                                    className="px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 :bg-slate-700 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeleteProduct}
                                    disabled={isDeleting}
                                    className="px-6 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg flex items-center gap-2 shadow-lg shadow-red-600/20 transition-all"
                                >
                                    {isDeleting ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                                    Delete Product
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
