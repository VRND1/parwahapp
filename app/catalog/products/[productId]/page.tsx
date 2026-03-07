'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, signOut } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '@/app/components/dashboard/Sidebar'
import { Header } from '@/app/components/dashboard/Header'
import {
    Package,
    ArrowLeft,
    Save,
    Loader2,
    AlertCircle,
    CheckCircle,
    DollarSign,
    Box,
    Layers,
    Plus,
    Trash2,
    X,
    RefreshCw
} from 'lucide-react'

// ─── Types ─────────────────────────────────────────────────────────────
interface Product {
    id: string
    sku: string
    product_name: string
    category_id: string
    category?: { name: string, gst_percent: number } | null
    mrp: number
    gst_percent: number
    hsn_sac: string
    is_active: boolean
    base_uom_id: string
}

interface Category {
    id: string
    name: string
    gst_percent: number
}

interface UOM {
    id: string
    code: string
    name: string
}

interface Conversion {
    id: string
    from_uom_id: string
    to_uom_id: string
    multiplier: number
    conversion_factor: number
    isNew?: boolean   // flag for newly added rows
}

interface PriceLevel {
    id?: string
    customer_level: string
    landed_price: number
}

// ─── Component ─────────────────────────────────────────────────────────
export default function EditProductPage() {
    const { user, profile } = useAuth()
    const router = useRouter()
    const params = useParams()
    const productId = params?.productId as string

    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    // Data
    const [product, setProduct] = useState<Product | null>(null)
    const [categories, setCategories] = useState<Category[]>([])
    const [uoms, setUoms] = useState<UOM[]>([])

    // Editable Product Fields
    const [productName, setProductName] = useState('')
    const [sku, setSku] = useState('')
    const [mrp, setMrp] = useState<string>('')
    const [isActive, setIsActive] = useState(true)

    // Pricing State
    const [basePrice, setBasePrice] = useState<string>('')
    const [levelPrices, setLevelPrices] = useState<Record<string, string>>({
        cf: '',
        ss: '',
        dbr: '',
        retailer: ''
    })

    // UOM Conversions
    const [conversions, setConversions] = useState<Conversion[]>([])
    const [deletedConversionIds, setDeletedConversionIds] = useState<string[]>([])

    // References
    const [priceListId, setPriceListId] = useState<string | null>(null)
    const [priceListItemId, setPriceListItemId] = useState<string | null>(null)
    const [baseUomId, setBaseUomId] = useState<string>('')
    const [priceUomId, setPriceUomId] = useState<string>('')  // Which UOM the prices are entered per

    // Track if form data differs from saved data
    const [hasChanges, setHasChanges] = useState(false)

    // ── Fetch Product & Related Data ───────────────────────────────────
    useEffect(() => {
        if (user && productId) {
            fetchProductData()
        }
    }, [user, productId])

    const fetchProductData = async () => {
        setLoading(true)
        setMessage(null)
        try {
            // 1. Fetch Product with category join
            const { data: prodData, error: prodError } = await supabase!
                .from('products')
                .select(`
                    *,
                    category:category_id (name, gst_percent)
                `)
                .eq('id', productId)
                .single()

            if (prodError) throw prodError
            setProduct(prodData)
            setProductName(prodData.product_name || '')
            setSku(prodData.sku || '')
            setMrp(prodData.mrp?.toString() || '')
            setIsActive(prodData.is_active ?? true)
            setBaseUomId(prodData.base_uom_id || '')

            // 2. Fetch Categories & UOMs
            const { data: catData } = await supabase!.from('product_categories').select('id, name, gst_percent').order('name')
            setCategories(catData || [])
            const { data: uomData } = await supabase!.from('uoms').select('id, code, name').order('code')
            setUoms(uomData || [])

            // 3. Fetch Conversions
            const { data: convData } = await supabase!
                .from('product_uom_conversions')
                .select('*')
                .eq('product_id', productId)
            setConversions((convData || []).map((c: any) => ({
                ...c,
                conversion_factor: c.conversion_factor ?? c.multiplier ?? 0,
                isNew: false
            })))
            setDeletedConversionIds([])

            // 4. Fetch Pricing (Universal price list)
            const { data: plData } = await supabase!
                .from('price_lists')
                .select('id')
                .ilike('name', '%Universal%')
                .eq('is_active', true)
                .limit(1)

            if (plData && plData.length > 0) {
                const plId = plData[0].id
                setPriceListId(plId)

                const { data: pliData } = await supabase!
                    .from('price_list_items')
                    .select('*')
                    .eq('price_list_id', plId)
                    .eq('product_id', productId)
                    .single()

                if (pliData) {
                    setPriceListItemId(pliData.id)
                    setBasePrice(pliData.base_price?.toString() || '')
                    setPriceUomId(pliData.price_uom_id || '')

                    const { data: levelsData } = await supabase!
                        .from('price_list_item_levels')
                        .select('*')
                        .eq('price_list_item_id', pliData.id)

                    if (levelsData) {
                        const newLevels: Record<string, string> = { cf: '', ss: '', dbr: '', retailer: '' }
                        levelsData.forEach((l: PriceLevel) => {
                            if (l.customer_level) {
                                newLevels[l.customer_level.toLowerCase()] = l.landed_price?.toString() || ''
                            }
                        })
                        setLevelPrices(newLevels)
                    }
                } else {
                    setPriceListItemId(null)
                    setBasePrice('')
                    setLevelPrices({ cf: '', ss: '', dbr: '', retailer: '' })
                }
            } else {
                setPriceListId(null)
                setPriceListItemId(null)
                setBasePrice('')
                setLevelPrices({ cf: '', ss: '', dbr: '', retailer: '' })
            }

            setHasChanges(false)
        } catch (error: any) {
            console.error('Error fetching data:', error)
            setMessage({ type: 'error', text: error.message })
        } finally {
            setLoading(false)
        }
    }

    // ── UOM Conversion Helpers ─────────────────────────────────────────
    const getUomCode = (id: string) => uoms.find(u => u.id === id)?.code || id

    const addConversionRow = () => {
        setConversions(prev => [
            ...prev,
            {
                id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                from_uom_id: '',
                to_uom_id: baseUomId || '',
                multiplier: 0,
                conversion_factor: 0,
                isNew: true
            }
        ])
        setHasChanges(true)
    }

    const removeConversion = (conv: Conversion) => {
        if (!conv.isNew) {
            setDeletedConversionIds(prev => [...prev, conv.id])
        }
        setConversions(prev => prev.filter(c => c.id !== conv.id))
        setHasChanges(true)
    }

    const updateConversion = (id: string, field: string, value: any) => {
        setConversions(prev => prev.map(c =>
            c.id === id ? { ...c, [field]: value } : c
        ))
        setHasChanges(true)
    }

    // ── Save Handler ───────────────────────────────────────────────────
    const handleSave = async () => {
        if (!product) return
        setSaving(true)
        setMessage(null)

        // Validation
        if (!productName.trim()) {
            setMessage({ type: 'error', text: 'Product name is required' })
            setSaving(false)
            return
        }
        if (!sku.trim()) {
            setMessage({ type: 'error', text: 'SKU is required' })
            setSaving(false)
            return
        }

        // Validate conversions
        for (const conv of conversions) {
            if (!conv.from_uom_id || !conv.to_uom_id) {
                setMessage({ type: 'error', text: 'Please select both From and To UOM for all conversion rows, or remove empty rows.' })
                setSaving(false)
                return
            }
            if (conv.from_uom_id === conv.to_uom_id) {
                setMessage({ type: 'error', text: `Conversion row cannot have the same From and To UOM (${getUomCode(conv.from_uom_id)}).` })
                setSaving(false)
                return
            }
            if (!conv.conversion_factor || conv.conversion_factor <= 0) {
                setMessage({ type: 'error', text: 'Conversion multiplier must be greater than 0.' })
                setSaving(false)
                return
            }
        }

        try {
            // ── 1. Update Product Basic Info ──
            const { error: prodUpdateError } = await supabase!
                .from('products')
                .update({
                    product_name: productName.trim(),
                    sku: sku.toUpperCase().trim(),
                    mrp: parseFloat(mrp) || 0,
                    is_active: isActive,
                })
                .eq('id', product.id)

            if (prodUpdateError) throw prodUpdateError

            // ── 2. Update/Create Pricing ──
            const basePriceNum = parseFloat(basePrice) || 0

            if (priceListItemId) {
                // Update existing price list item
                const { error: pliUpdateErr } = await supabase!
                    .from('price_list_items')
                    .update({
                        base_price: basePriceNum,
                        price_uom_id: priceUomId || baseUomId
                    })
                    .eq('id', priceListItemId)

                if (pliUpdateErr) {
                    console.error('Error updating price list item:', pliUpdateErr)
                }

                // Update/Insert level prices
                const levelsToUpdate = ['cf', 'ss', 'dbr', 'retailer']
                for (const level of levelsToUpdate) {
                    const price = parseFloat(levelPrices[level]) || 0

                    const { data: existing } = await supabase!
                        .from('price_list_item_levels')
                        .select('id')
                        .eq('price_list_item_id', priceListItemId)
                        .eq('customer_level', level)
                        .maybeSingle()

                    if (existing) {
                        await supabase!
                            .from('price_list_item_levels')
                            .update({ landed_price: price })
                            .eq('id', existing.id)
                    } else if (price > 0) {
                        await supabase!
                            .from('price_list_item_levels')
                            .insert({
                                price_list_item_id: priceListItemId,
                                customer_level: level,
                                landed_price: price
                            })
                    }
                }
            } else if (priceListId && basePriceNum > 0) {
                // Create new price list item — use the explicit Price UOM selected by user
                const priceUomForInsert = priceUomId || baseUomId;

                const { data: newPliData, error: newPliError } = await supabase!
                    .from('price_list_items')
                    .insert({
                        price_list_id: priceListId,
                        product_id: product.id,
                        price_uom_id: priceUomForInsert,
                        base_price: basePriceNum
                    })
                    .select()
                    .single()

                if (newPliError) {
                    console.error('Error creating price list item:', newPliError)
                } else if (newPliData) {
                    setPriceListItemId(newPliData.id)

                    // Insert level prices
                    const levelsToInsert: { price_list_item_id: string, customer_level: string, landed_price: number }[] = []
                    for (const [level, priceStr] of Object.entries(levelPrices)) {
                        const price = parseFloat(priceStr)
                        if (price > 0) {
                            levelsToInsert.push({
                                price_list_item_id: newPliData.id,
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

            // ── 3. Handle Conversion Deletions ──
            if (deletedConversionIds.length > 0) {
                const { error: delConvError } = await supabase!
                    .from('product_uom_conversions')
                    .delete()
                    .in('id', deletedConversionIds)

                if (delConvError) {
                    console.error('Error deleting conversions:', delConvError)
                }
            }

            // ── 4. Handle Conversion Updates & Inserts ──
            for (const conv of conversions) {
                if (conv.isNew) {
                    // Insert new conversion
                    const { error: insertConvError } = await supabase!
                        .from('product_uom_conversions')
                        .insert({
                            product_id: product.id,
                            from_uom_id: conv.from_uom_id,
                            to_uom_id: conv.to_uom_id,
                            multiplier: conv.conversion_factor,
                            conversion_factor: conv.conversion_factor
                        })

                    if (insertConvError) {
                        console.error('Error inserting new conversion:', insertConvError)
                    }
                } else {
                    // Update existing conversion
                    const { error: updateConvError } = await supabase!
                        .from('product_uom_conversions')
                        .update({
                            from_uom_id: conv.from_uom_id,
                            to_uom_id: conv.to_uom_id,
                            conversion_factor: conv.conversion_factor,
                            multiplier: conv.conversion_factor
                        })
                        .eq('id', conv.id)

                    if (updateConvError) {
                        console.error('Error updating conversion:', updateConvError)
                    }
                }
            }

            setMessage({ type: 'success', text: 'Product updated successfully! All changes saved.' })
            setHasChanges(false)

            // Refresh data to get clean state from DB
            await fetchProductData()

        } catch (error: any) {
            console.error('Error saving:', error)
            setMessage({ type: 'error', text: error.message || 'Failed to update product' })
        } finally {
            setSaving(false)
        }
    }

    // ── Auto-dismiss Success Message ───────────────────────────────────
    useEffect(() => {
        if (message?.type === 'success') {
            const timer = setTimeout(() => setMessage(null), 5000)
            return () => clearTimeout(timer)
        }
    }, [message])

    if (!user) return null

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50/30">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-6 lg:p-8 w-full max-w-[1400px] mx-auto">
                    {/* ─── Header ─── */}
                    <div className="mb-8">
                        <button
                            onClick={() => router.push('/catalog/products')}
                            className="group flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600 mb-4 transition-colors"
                        >
                            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                            Back to Products
                        </button>
                        <div className="flex items-center justify-between flex-wrap gap-4">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl shadow-lg shadow-primary-500/20">
                                    <Package className="text-white" size={24} />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-gray-900">
                                        {loading ? 'Loading...' : product?.product_name}
                                    </h1>
                                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                                        {!loading && product && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-mono font-medium bg-gray-100 text-gray-600 border border-gray-200">
                                                {product.sku}
                                            </span>
                                        )}
                                        {!loading && product?.category && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100">
                                                {product.category.name}
                                            </span>
                                        )}
                                        {!loading && product && (
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium ${isActive ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                                                {isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {!loading && product && (
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => router.push('/catalog/products')}
                                        className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-xl shadow-lg shadow-primary-600/20 text-sm font-semibold flex items-center gap-2 disabled:opacity-70 transition-all active:scale-[0.98]"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                        {saving ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center h-64 gap-3">
                            <Loader2 className="animate-spin text-primary-600" size={32} />
                            <p className="text-sm text-gray-400">Loading product details...</p>
                        </div>
                    ) : !product ? (
                        <div className="text-center p-16 bg-white rounded-2xl border border-gray-200 shadow-sm">
                            <AlertCircle className="mx-auto text-gray-300 mb-3" size={40} />
                            <p className="text-gray-500 font-medium">Product not found</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* ─── Success / Error Banner ─── */}
                            {message && (
                                <div className={`p-4 rounded-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 ${message.type === 'success'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}>
                                    <div className="flex items-center gap-3">
                                        {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        <span className="text-sm font-medium">{message.text}</span>
                                    </div>
                                    <button
                                        onClick={() => setMessage(null)}
                                        className="p-1 hover:bg-black/5 rounded-lg transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            )}

                            {/* ─── Two-Column Layout ─── */}
                            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                                {/* ─── Left Column: Product Info ─── */}
                                <div className="lg:col-span-3 space-y-6">
                                    {/* Basic Details Card */}
                                    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-slate-50 to-white">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-1.5 bg-primary-100 rounded-lg">
                                                    <Package size={16} className="text-primary-600" />
                                                </div>
                                                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Basic Details</h2>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Product Name *</label>
                                                    <input
                                                        type="text"
                                                        value={productName}
                                                        onChange={(e) => { setProductName(e.target.value); setHasChanges(true) }}
                                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                                        placeholder="Product name"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">SKU *</label>
                                                    <input
                                                        type="text"
                                                        value={sku}
                                                        onChange={(e) => { setSku(e.target.value.toUpperCase()); setHasChanges(true) }}
                                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 font-mono focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                                        placeholder="PROD-001"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">MRP</label>
                                                    <div className="relative">
                                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">₹</span>
                                                        <input
                                                            type="number"
                                                            value={mrp}
                                                            onChange={(e) => { setMrp(e.target.value); setHasChanges(true) }}
                                                            className="w-full pl-8 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">GST % (Category)</label>
                                                    <div className="relative">
                                                        <input
                                                            type="number"
                                                            value={product.category?.gst_percent || 18}
                                                            disabled
                                                            className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm text-gray-500 cursor-default"
                                                        />
                                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
                                                    </div>
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Status</label>
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={() => { setIsActive(true); setHasChanges(true) }}
                                                            className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${isActive
                                                                ? 'bg-green-50 text-green-700 border-green-300 ring-2 ring-green-500/20'
                                                                : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500' : 'bg-gray-300'}`} />
                                                                Active
                                                            </div>
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => { setIsActive(false); setHasChanges(true) }}
                                                            className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${!isActive
                                                                ? 'bg-red-50 text-red-700 border-red-300 ring-2 ring-red-500/20'
                                                                : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
                                                                }`}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <div className={`w-2 h-2 rounded-full ${!isActive ? 'bg-red-500' : 'bg-gray-300'}`} />
                                                                Inactive
                                                            </div>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Customer Level Pricing Card */}
                                    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-amber-50/60 to-white">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-1.5 bg-amber-100 rounded-lg">
                                                    <Layers size={16} className="text-amber-600" />
                                                </div>
                                                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Customer Level Prices</h2>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                                {[
                                                    { label: 'C&F', key: 'cf', color: 'blue' },
                                                    { label: 'SS', key: 'ss', color: 'violet' },
                                                    { label: 'Distributor', key: 'dbr', color: 'emerald' },
                                                    { label: 'Retailer', key: 'retailer', color: 'orange' }
                                                ].map(({ label, key, color }) => (
                                                    <div key={key} className={`rounded-xl border p-3.5 transition-all hover:shadow-sm ${color === 'blue' ? 'border-blue-100 bg-blue-50/30 hover:border-blue-200'
                                                        : color === 'violet' ? 'border-violet-100 bg-violet-50/30 hover:border-violet-200'
                                                            : color === 'emerald' ? 'border-emerald-100 bg-emerald-50/30 hover:border-emerald-200'
                                                                : 'border-orange-100 bg-orange-50/30 hover:border-orange-200'
                                                        }`}>
                                                        <label className={`block text-[10px] font-bold uppercase tracking-widest mb-2 ${color === 'blue' ? 'text-blue-500'
                                                            : color === 'violet' ? 'text-violet-500'
                                                                : color === 'emerald' ? 'text-emerald-500'
                                                                    : 'text-orange-500'
                                                            }`}>{label}</label>
                                                        <div className="relative">
                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">₹</span>
                                                            <input
                                                                type="number"
                                                                value={levelPrices[key] || ''}
                                                                onChange={(e) => { setLevelPrices({ ...levelPrices, [key]: e.target.value }); setHasChanges(true) }}
                                                                className="w-full pl-8 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
                                                                placeholder="0.00"
                                                            />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* ─── Right Column: Pricing & Conversions ─── */}
                                <div className="lg:col-span-2 space-y-6">
                                    {/* Base Price Card */}
                                    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-green-50/60 to-white">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-1.5 bg-green-100 rounded-lg">
                                                    <DollarSign size={16} className="text-green-600" />
                                                </div>
                                                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Base Price</h2>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            {/* Price Per UOM */}
                                            <div className="mb-4">
                                                <label className="block text-xs font-medium text-gray-500 mb-1.5">Price Per (UOM) *</label>
                                                <select
                                                    value={priceUomId || ''}
                                                    onChange={(e) => { setPriceUomId(e.target.value); setHasChanges(true) }}
                                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20 outline-none"
                                                >
                                                    <option value="">-- Same as Base UOM --</option>
                                                    {uoms.map(u => (
                                                        <option key={u.id} value={u.id}>{u.code} ({u.name})</option>
                                                    ))}
                                                </select>
                                                <p className="text-[10px] text-gray-400 mt-1">Which unit are these prices entered per?</p>
                                            </div>

                                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Universal Price</label>
                                            <div className="relative">
                                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-gray-400 font-medium">₹</span>
                                                <input
                                                    type="number"
                                                    value={basePrice}
                                                    onChange={(e) => { setBasePrice(e.target.value); setHasChanges(true) }}
                                                    className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-lg font-semibold text-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <p className="text-[11px] text-gray-400 mt-2">Fallback price when no level-specific price is set.</p>
                                            {!priceListItemId && priceListId && (
                                                <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                                                    <AlertCircle size={12} />
                                                    No pricing entry exists yet. It will be created when you save.
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Pack Sizes & Conversions Card */}
                                    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-white">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="p-1.5 bg-blue-100 rounded-lg">
                                                        <Box size={16} className="text-blue-600" />
                                                    </div>
                                                    <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Pack Sizes</h2>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={addConversionRow}
                                                    className="text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-3 py-1.5 rounded-lg border border-primary-200 transition-all flex items-center gap-1.5 shadow-sm"
                                                >
                                                    <Plus size={14} />
                                                    Add Row
                                                </button>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            {conversions.length === 0 ? (
                                                <div className="text-center py-8">
                                                    <Box className="mx-auto text-gray-200 mb-2" size={32} />
                                                    <p className="text-sm text-gray-400">No conversions configured</p>
                                                    <p className="text-xs text-gray-300 mt-1">Base UOM: {getUomCode(baseUomId)}</p>
                                                    <button
                                                        type="button"
                                                        onClick={addConversionRow}
                                                        className="mt-4 text-xs font-medium text-primary-600 hover:text-primary-700 hover:bg-primary-50 px-4 py-2 rounded-lg border border-dashed border-primary-300 transition-all inline-flex items-center gap-1.5"
                                                    >
                                                        <Plus size={14} />
                                                        Add First Conversion
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {conversions.map((conv, idx) => (
                                                        <div key={conv.id} className={`group relative flex items-center gap-2.5 p-3 rounded-xl border transition-all ${conv.isNew
                                                            ? 'bg-primary-50/30 border-primary-200 hover:border-primary-300'
                                                            : 'bg-gray-50 border-gray-100 hover:border-gray-200'
                                                            }`}>
                                                            {/* From UOM w/ "1" prefix */}
                                                            <span className="text-xs font-semibold text-gray-400 shrink-0">1</span>
                                                            {conv.isNew ? (
                                                                <select
                                                                    value={conv.from_uom_id}
                                                                    onChange={(e) => updateConversion(conv.id, 'from_uom_id', e.target.value)}
                                                                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                                                >
                                                                    <option value="">From...</option>
                                                                    {uoms.map(u => (
                                                                        <option key={u.id} value={u.id}>{u.code}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <span className="text-xs font-semibold text-gray-600 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 whitespace-nowrap">
                                                                    {getUomCode(conv.from_uom_id)}
                                                                </span>
                                                            )}

                                                            <span className="text-gray-300 shrink-0">=</span>

                                                            {/* Multiplier */}
                                                            <input
                                                                type="number"
                                                                value={conv.conversion_factor || ''}
                                                                onChange={(e) => {
                                                                    const val = parseFloat(e.target.value) || 0
                                                                    updateConversion(conv.id, 'conversion_factor', val)
                                                                    updateConversion(conv.id, 'multiplier', val)
                                                                }}
                                                                className="w-20 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                                                placeholder="0"
                                                                min="0"
                                                            />

                                                            {/* To UOM */}
                                                            {conv.isNew ? (
                                                                <select
                                                                    value={conv.to_uom_id}
                                                                    onChange={(e) => updateConversion(conv.id, 'to_uom_id', e.target.value)}
                                                                    className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none"
                                                                >
                                                                    <option value="">To...</option>
                                                                    {uoms.map(u => (
                                                                        <option key={u.id} value={u.id}>{u.code}</option>
                                                                    ))}
                                                                </select>
                                                            ) : (
                                                                <span className="text-xs font-semibold text-gray-600 bg-white px-2.5 py-1.5 rounded-lg border border-gray-200 whitespace-nowrap">
                                                                    {getUomCode(conv.to_uom_id)}
                                                                </span>
                                                            )}

                                                            {/* Delete Button */}
                                                            <button
                                                                type="button"
                                                                onClick={() => removeConversion(conv)}
                                                                className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 shrink-0"
                                                                title="Remove conversion"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>

                                                            {/* New badge */}
                                                            {conv.isNew && (
                                                                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-primary-500 text-white text-[9px] font-bold rounded-full uppercase">
                                                                    New
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ─── Sticky Save Bar (Mobile) ─── */}
                            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-200 p-4 z-30">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => router.push('/catalog/products')}
                                        className="flex-1 px-4 py-2.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-all text-center"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="flex-[2] px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-xl shadow-lg shadow-primary-600/20 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70 transition-all"
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                        {saving ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </div>

                            {/* spacer for mobile sticky bar */}
                            <div className="lg:hidden h-20" />
                        </div>
                    )}

                </main>
            </div>
        </div>
    )
}
