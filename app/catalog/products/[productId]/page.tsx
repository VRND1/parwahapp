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
    Layers
} from 'lucide-react'

// Types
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
    multiplier: number // This is often stored as conversion_factor in new schema
    conversion_factor: number
}

interface PriceListItem {
    id: string
    base_price: number
    price_uom_id: string
}

interface PriceLevel {
    id?: string
    customer_level: string // 'cf', 'ss', 'dbr', 'retailer'
    landed_price: number
}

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

    // Editable State
    const [mrp, setMrp] = useState<string>('')
    const [basePrice, setBasePrice] = useState<string>('')

    // Level prices
    const [levelPrices, setLevelPrices] = useState<Record<string, string>>({
        cf: '',
        ss: '',
        dbr: '',
        retailer: ''
    })

    // UOM Conversions (e.g. 1 Carton = X Boxes)
    // We'll focus on the primary ones: Carton -> Box, Carton -> PCS, Box -> PCS
    // The exact structure depends on what is already created. 
    // For simplicity, we'll fetch all conversions where product_id = this product
    const [conversions, setConversions] = useState<Conversion[]>([])

    // References
    const [priceListId, setPriceListId] = useState<string | null>(null)
    const [priceListItemId, setPriceListItemId] = useState<string | null>(null)

    useEffect(() => {
        if (user && productId) {
            fetchProductData()
        }
    }, [user, productId])

    const fetchProductData = async () => {
        setLoading(true)
        try {
            // 1. Fetch Product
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
            setMrp(prodData.mrp?.toString() || '')

            // 2. Fetch Categories & UOMs
            const { data: catData } = await supabase!.from('product_categories').select('*')
            setCategories(catData || [])
            const { data: uomData } = await supabase!.from('uoms').select('*')
            setUoms(uomData || [])

            // 3. Fetch Conversions
            const { data: convData } = await supabase!
                .from('product_uom_conversions')
                .select('*')
                .eq('product_id', productId)
            setConversions(convData || [])

            // 4. Fetch Pricing
            // First get the Universal Price List (usually active one or with 'Universal' in name)
            // Or use the one linked to orders by default.
            // Let's search for "Universal Price List - 8%" as a default or just any active list.
            const { data: plData } = await supabase!
                .from('price_lists')
                .select('id')
                .ilike('name', '%Universal%')
                .eq('is_active', true)
                .limit(1)

            if (plData && plData.length > 0) {
                const plId = plData[0].id
                setPriceListId(plId)

                // Get Item Pricing
                const { data: pliData } = await supabase!
                    .from('price_list_items')
                    .select('*')
                    .eq('price_list_id', plId)
                    .eq('product_id', productId)
                    .single()

                if (pliData) {
                    setPriceListItemId(pliData.id)
                    setBasePrice(pliData.base_price?.toString() || '')

                    // Get Levels
                    const { data: levelsData } = await supabase!
                        .from('price_list_item_levels')
                        .select('*')
                        .eq('price_list_item_id', pliData.id)

                    if (levelsData) {
                        const newLevels = { ...levelPrices }
                        levelsData.forEach((l: PriceLevel) => {
                            if (l.customer_level) {
                                newLevels[l.customer_level.toLowerCase()] = l.landed_price?.toString() || ''
                            }
                        })
                        setLevelPrices(newLevels)
                    }
                }
            }

        } catch (error: any) {
            console.error('Error fetching data:', error)
            setMessage({ type: 'error', text: error.message })
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!product) return
        setSaving(true)
        setMessage(null)

        try {
            // 1. Update Product Basic Info (MRP, Name, etc.)
            // We only expose MRP here for simplicity, but could add others.
            const { error: prodUpdateError } = await supabase!
                .from('products')
                .update({
                    mrp: parseFloat(mrp) || 0,
                    // Add other fields if editable
                })
                .eq('id', product.id)

            if (prodUpdateError) throw prodUpdateError

            // 2. Update Pricing
            if (priceListItemId) {
                // Update Base Price
                await supabase!
                    .from('price_list_items')
                    .update({ base_price: parseFloat(basePrice) || 0 })
                    .eq('id', priceListItemId)

                // Update Levels
                // We upsert levels based on price_list_item_id + customer_level
                // But there is no unique constraint on (item_id, level) in schema explicit check?
                // Actually usually there is. Let's try to upsert by finding ID first or assume logic.
                // Since we fetched them, we know if they exist.

                const levelsToUpdate = ['cf', 'ss', 'dbr', 'retailer']
                for (const level of levelsToUpdate) {
                    const price = parseFloat(levelPrices[level]) || 0

                    // Check if exists
                    const { data: existing } = await supabase!
                        .from('price_list_item_levels')
                        .select('id')
                        .eq('price_list_item_id', priceListItemId)
                        .eq('customer_level', level) // This might need casing check, usually lowercase in DB
                        .single()

                    if (existing) {
                        await supabase!
                            .from('price_list_item_levels')
                            .update({ landed_price: price })
                            .eq('id', existing.id)
                    } else {
                        await supabase!
                            .from('price_list_item_levels')
                            .insert({
                                price_list_item_id: priceListItemId,
                                customer_level: level,
                                landed_price: price
                            })
                    }
                }
            }

            // 3. Update Conversions
            // For now, we just save the ones we have in state if user edited them.
            // (Code for editing conversions not fully shown in UI yet, but placeholder logic)
            for (const conv of conversions) {
                await supabase!
                    .from('product_uom_conversions')
                    .update({
                        conversion_factor: conv.conversion_factor,
                        multiplier: conv.conversion_factor // Sync both for safety
                    })
                    .eq('id', conv.id)
            }

            setMessage({ type: 'success', text: 'Product updated successfully' })
            // Refresh data
            await fetchProductData()

        } catch (error: any) {
            console.error('Error saving:', error)
            setMessage({ type: 'error', text: error.message || 'Failed to update product' })
        } finally {
            setSaving(false)
        }
    }

    const getUomCode = (id: string) => uoms.find(u => u.id === id)?.code || id

    if (!user) return null

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-blue-50/30">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-6 lg:p-8 w-full">
                    {/* ─── Premium Header ─── */}
                    <div className="mb-8">
                        <button
                            onClick={() => router.back()}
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
                                    <div className="flex items-center gap-2 mt-1">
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
                                    </div>
                                </div>
                            </div>
                            {!loading && product && (
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => router.back()}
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
                                <div className={`p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${message.type === 'success'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}>
                                    {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                    <span className="text-sm font-medium">{message.text}</span>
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
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Product Name</label>
                                                    <input
                                                        type="text"
                                                        value={product.product_name}
                                                        disabled
                                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 cursor-default"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">SKU</label>
                                                    <input
                                                        type="text"
                                                        value={product.sku}
                                                        disabled
                                                        className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 font-mono cursor-default"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">MRP</label>
                                                    <div className="relative">
                                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">₹</span>
                                                        <input
                                                            type="number"
                                                            value={mrp}
                                                            onChange={(e) => setMrp(e.target.value)}
                                                            className="w-full pl-8 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all outline-none"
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
                                                            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-600 cursor-default"
                                                        />
                                                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-gray-400">%</span>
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
                                                                onChange={(e) => setLevelPrices({ ...levelPrices, [key]: e.target.value })}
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
                                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Universal Price</label>
                                            <div className="relative">
                                                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-gray-400 font-medium">₹</span>
                                                <input
                                                    type="number"
                                                    value={basePrice}
                                                    onChange={(e) => setBasePrice(e.target.value)}
                                                    className="w-full pl-9 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-lg font-semibold text-gray-800 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all outline-none"
                                                />
                                            </div>
                                            <p className="text-[11px] text-gray-400 mt-2">Fallback price when no level-specific price is set.</p>
                                        </div>
                                    </div>

                                    {/* Pack Sizes & Conversions Card */}
                                    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
                                        <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-white">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-1.5 bg-blue-100 rounded-lg">
                                                    <Box size={16} className="text-blue-600" />
                                                </div>
                                                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wide">Pack Sizes</h2>
                                            </div>
                                        </div>
                                        <div className="p-6">
                                            {conversions.length === 0 ? (
                                                <div className="text-center py-6">
                                                    <Box className="mx-auto text-gray-200 mb-2" size={32} />
                                                    <p className="text-sm text-gray-400">No conversions configured</p>
                                                    <p className="text-xs text-gray-300 mt-1">Base UOM: {getUomCode(product.base_uom_id)}</p>
                                                </div>
                                            ) : (
                                                <div className="space-y-3">
                                                    {conversions.map((conv, idx) => (
                                                        <div key={conv.id} className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors">
                                                            <span className="text-xs font-semibold text-gray-500 bg-white px-2.5 py-1 rounded-lg border border-gray-200 whitespace-nowrap">
                                                                1 {getUomCode(conv.from_uom_id)}
                                                            </span>
                                                            <span className="text-gray-300">=</span>
                                                            <input
                                                                type="number"
                                                                value={conv.conversion_factor}
                                                                onChange={(e) => {
                                                                    const newVal = parseFloat(e.target.value) || 0
                                                                    const newConvs = [...conversions]
                                                                    newConvs[idx].conversion_factor = newVal
                                                                    setConversions(newConvs)
                                                                }}
                                                                className="w-16 px-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm text-center font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none"
                                                            />
                                                            <span className="text-xs font-semibold text-gray-500 bg-white px-2.5 py-1 rounded-lg border border-gray-200 whitespace-nowrap">
                                                                {getUomCode(conv.to_uom_id)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                </main>
            </div>
        </div>
    )
}
