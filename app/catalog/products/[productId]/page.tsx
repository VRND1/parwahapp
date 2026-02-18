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
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-8 w-full">
                    {/* Header */}
                    <div className="flex items-center gap-4 mb-6">
                        <button
                            onClick={() => router.back()}
                            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Edit Product
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {loading ? 'Loading...' : `${product?.product_name} (${product?.sku})`}
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center h-64">
                            <Loader2 className="animate-spin text-primary-600" size={32} />
                        </div>
                    ) : !product ? (
                        <div className="text-center p-12 text-gray-500">Product not found</div>
                    ) : (
                        <div className="space-y-6">
                            {message && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success'
                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                    : 'bg-red-50 text-red-700 border border-red-200'
                                    }`}>
                                    {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                                    {message.text}
                                </div>
                            )}

                            {/* Basic Info Card */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Package size={20} className="text-primary-600" />
                                    Basic Details
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                                        <input
                                            type="text"
                                            value={product.product_name}
                                            disabled // Keep name read-only or editable if desired
                                            className="w-full px-4 py-2 bg-gray-100 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU</label>
                                        <input
                                            type="text"
                                            value={product.sku}
                                            disabled
                                            className="w-full px-4 py-2 bg-gray-100 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-500 font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">MRP</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                                            <input
                                                type="number"
                                                value={mrp}
                                                onChange={(e) => setMrp(e.target.value)}
                                                className="w-full pl-8 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GST % (Category)</label>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                value={product.category?.gst_percent || 18}
                                                disabled
                                                className="w-full px-4 py-2 bg-gray-100 dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-500"
                                            />
                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Pricing Card */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <DollarSign size={20} className="text-green-600" />
                                    Pricing Configuration
                                </h2>

                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Base Price (Universal)</label>
                                    <div className="relative max-w-sm">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                                        <input
                                            type="number"
                                            value={basePrice}
                                            onChange={(e) => setBasePrice(e.target.value)}
                                            className="w-full pl-8 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">This is the fallback price if no level price is found.</p>
                                </div>

                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                    <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-4">Customer Level Prices</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                                        {['CF', 'SS', 'Distributor', 'Retailer'].map((label) => {
                                            const key = label === 'Distributor' ? 'dbr' : label.toLowerCase()
                                            return (
                                                <div key={key}>
                                                    <label className="block text-xs font-medium text-gray-500 uppercase mb-1">{label}</label>
                                                    <div className="relative">
                                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">₹</span>
                                                        <input
                                                            type="number"
                                                            value={levelPrices[key] || ''}
                                                            onChange={(e) => setLevelPrices({ ...levelPrices, [key]: e.target.value })}
                                                            className="w-full pl-8 pr-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500"
                                                            placeholder="0.00"
                                                        />
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* UOM Conversions Card */}
                            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm p-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Box size={20} className="text-blue-600" />
                                    Pack Sizes & Conversions
                                </h2>

                                {conversions.length === 0 ? (
                                    <p className="text-gray-500 text-sm">No conversions configured. (Base: {getUomCode(product.base_uom_id)})</p>
                                ) : (
                                    <div className="space-y-4">
                                        {conversions.map((conv, idx) => (
                                            <div key={conv.id} className="flex items-center gap-3 bg-gray-50 dark:bg-slate-900 p-3 rounded-lg border border-gray-200 dark:border-slate-700">
                                                <div className="flex-1 flex items-center gap-2 text-sm">
                                                    <span className="font-medium">1 {getUomCode(conv.from_uom_id)}</span>
                                                    <span className="text-gray-400">=</span>
                                                    <input
                                                        type="number"
                                                        value={conv.conversion_factor}
                                                        onChange={(e) => {
                                                            const newVal = parseFloat(e.target.value) || 0
                                                            const newConvs = [...conversions]
                                                            newConvs[idx].conversion_factor = newVal
                                                            setConversions(newConvs)
                                                        }}
                                                        className="w-20 px-2 py-1 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded text-center"
                                                    />
                                                    <span className="font-medium">{getUomCode(conv.to_uom_id)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl shadow-lg shadow-primary-600/20 font-medium flex items-center gap-2 disabled:opacity-70 transition-all"
                                >
                                    {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}
