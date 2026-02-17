'use client'

/**
 * Catalog → UOM Conversions (Step 2)
 * Route: /catalog/products/[productId]/uom-conversions
 *
 * Lets the admin define conversion edges between UOMs for a product
 * (e.g. 1 CARTON = 12 PCS, 1 JAR = 30 PCS).
 *
 * Saves via `upsert_product_uom_edges_v1` RPC.
 * After success, navigates to Step 3 (Pricing — stub).
 *
 * Follows the same Supabase-direct + error-handling style as
 * app/orders/page.tsx and app/catalog/create-product/page.tsx.
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '@/app/components/dashboard/Sidebar'
import { Header } from '@/app/components/dashboard/Header'
import { signOut } from '@/lib/auth'
import {
    ArrowLeft,
    AlertCircle,
    CheckCircle,
    X,
    Loader2,
    Plus,
    Trash2,
    Save,
    ArrowRight,
    Ruler,
    Package,
    ShieldCheck,
    RefreshCw
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────
interface UOM {
    id: string
    code: string
    name?: string
}

interface ProductInfo {
    sku: string
    product_name: string
    base_uom_id: string
}

interface ConversionEdge {
    from_uom_id: string
    to_uom_id: string
    multiplier: number | string // string while the user is typing
}

// ─── Page Component ───────────────────────────────────────────────────
export default function UomConversionsPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()
    const params = useParams()
    const productId = params?.productId as string

    // Layout
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Data
    const [uoms, setUoms] = useState<UOM[]>([])
    const [productInfo, setProductInfo] = useState<ProductInfo | null>(null)
    const [loadingData, setLoadingData] = useState(true)

    // Dynamic rows
    const [edges, setEdges] = useState<ConversionEdge[]>([
        { from_uom_id: '', to_uom_id: '', multiplier: '' }
    ])

    // Submission
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    // Refs
    const mountedRef = useRef(true)
    const fetchedRef = useRef(false)

    // Role check — same as create-product
    const canManageProducts = useMemo(() =>
        ['superadmin', 'operations_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // Resolve base UOM code for display
    const baseUomCode = useMemo(() => {
        if (!productInfo?.base_uom_id || uoms.length === 0) return '—'
        const found = uoms.find(u => u.id === productInfo.base_uom_id)
        return found?.code ?? '—'
    }, [productInfo, uoms])

    // ─── Fetch UOMs + Product info ────────────────────────────────────────
    const fetchData = useCallback(async () => {
        if (!supabase || !productId || fetchedRef.current) return

        fetchedRef.current = true
        setLoadingData(true)

        try {
            // Parallel fetches
            const [uomRes, productRes] = await Promise.all([
                supabase.from('uoms').select('id, code, name').order('code'),
                supabase.from('products').select('sku, product_name, base_uom_id').eq('id', productId).single()
            ])

            if (uomRes.error) {
                console.error('Error fetching UOMs:', uomRes.error)
                if (mountedRef.current) setError(`Failed to load UOMs: ${uomRes.error.message}`)
            } else if (mountedRef.current) {
                setUoms(uomRes.data || [])
            }

            if (productRes.error) {
                console.error('Error fetching product:', productRes.error)
                if (mountedRef.current) setError(`Failed to load product: ${productRes.error.message}`)
            } else if (mountedRef.current) {
                setProductInfo(productRes.data as ProductInfo)
            }
        } catch (err: any) {
            console.error('Error in fetchData:', err)
            if (mountedRef.current) setError(err.message || 'Failed to load page data')
        } finally {
            if (mountedRef.current) setLoadingData(false)
        }
    }, [productId])

    // ─── Auth & init ──────────────────────────────────────────────────────
    useEffect(() => {
        mountedRef.current = true

        if (!authLoading && !user) {
            router.push('/login')
            return
        }

        if (!authLoading && profile && profile.status === 'inactive') {
            router.push('/login?error=inactive')
            return
        }

        if (!authLoading && user && profile) {
            fetchData()
        }

        return () => { mountedRef.current = false }
    }, [user, profile, authLoading, router, fetchData])

    // ─── Edge helpers ─────────────────────────────────────────────────────
    const addRow = () => {
        setEdges(prev => [...prev, { from_uom_id: '', to_uom_id: '', multiplier: '' }])
    }

    const removeRow = (index: number) => {
        setEdges(prev => prev.filter((_, i) => i !== index))
    }

    const updateEdge = (index: number, field: keyof ConversionEdge, value: string | number) => {
        setEdges(prev => {
            const updated = [...prev]
            updated[index] = { ...updated[index], [field]: value }
            return updated
        })
    }

    // ─── Client-side validation ───────────────────────────────────────────
    const validate = (): string | null => {
        if (edges.length === 0) {
            return 'Please add at least one conversion row.'
        }

        for (let i = 0; i < edges.length; i++) {
            const e = edges[i]
            if (!e.from_uom_id) return `Row ${i + 1}: please select a "From UOM".`
            if (!e.to_uom_id) return `Row ${i + 1}: please select a "To UOM".`
            if (e.from_uom_id === e.to_uom_id) return `Row ${i + 1}: "From UOM" and "To UOM" must be different.`

            const mult = typeof e.multiplier === 'string' ? parseFloat(e.multiplier) : e.multiplier
            if (isNaN(mult) || mult <= 0) return `Row ${i + 1}: multiplier must be a number greater than 0.`
        }

        // Duplicate edge check: same pair (from, to) cannot appear twice
        const seen = new Set<string>()
        for (let i = 0; i < edges.length; i++) {
            const key = `${edges[i].from_uom_id}→${edges[i].to_uom_id}`
            if (seen.has(key)) {
                const fromCode = uoms.find(u => u.id === edges[i].from_uom_id)?.code ?? '?'
                const toCode = uoms.find(u => u.id === edges[i].to_uom_id)?.code ?? '?'
                return `Duplicate conversion: ${fromCode} → ${toCode} appears more than once.`
            }
            seen.add(key)
        }

        return null
    }

    // ─── Save handler ─────────────────────────────────────────────────────
    const handleSave = async () => {
        if (!supabase) {
            setError('Supabase client is not available')
            return
        }

        const validationError = validate()
        if (validationError) {
            setError(validationError)
            return
        }

        setError(null)
        setSuccess(null)
        setSaving(true)

        try {
            // Prepare payload – ensure multiplier is always a number
            const payload = edges.map(e => ({
                from_uom_id: e.from_uom_id,
                to_uom_id: e.to_uom_id,
                multiplier: typeof e.multiplier === 'string' ? parseFloat(e.multiplier) : e.multiplier
            }))

            const { data, error: rpcError } = await supabase.rpc('upsert_product_uom_edges_v1', {
                p_product_id: productId,
                p_edges: payload
            })

            if (rpcError) {
                console.error('[RPC upsert_product_uom_edges_v1] Error:', {
                    code: rpcError.code,
                    message: rpcError.message,
                    details: (rpcError as any).details,
                    hint: (rpcError as any).hint
                })

                let errorMessage = 'Failed to save conversions'
                const msg = rpcError?.message || String(rpcError)

                if (msg) {
                    if (rpcError.code === 'PGRST202' || msg.includes('does not exist') || msg.includes('Could not find the function')) {
                        errorMessage = 'The upsert_product_uom_edges_v1 RPC function is not available in the database. Please contact the administrator.'
                    } else if (msg.includes('permission') || msg.includes('denied') || rpcError.code === '42501') {
                        errorMessage = 'Access denied: You do not have permission to update UOM conversions.'
                    } else {
                        errorMessage = msg
                    }
                }

                if (mountedRef.current) setError(errorMessage)
                return
            }

            if (mountedRef.current) {
                setSuccess('Saved conversions successfully')
            }
        } catch (err: any) {
            // Suppress browser-extension errors
            if (err?.message && (
                err.message.includes('disconnected port') ||
                err.message.includes('proxy.js') ||
                err.message.includes('backendManager.js')
            )) return

            console.error('Error in handleSave:', err)
            if (mountedRef.current) setError(err.message || 'An unexpected error occurred')
        } finally {
            if (mountedRef.current) setSaving(false)
        }
    }

    const handleSignOut = async () => {
        await signOut()
        router.push('/login')
    }

    // ─── Loading / guard states ───────────────────────────────────────────
    if (!isSupabaseConfigured()) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Configuration Required</h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">Supabase is not configured. Please check your .env.local file.</p>
                </div>
            </div>
        )
    }

    if (authLoading || loadingData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
                    <p className="text-gray-500 dark:text-gray-400">Loading UOM conversions…</p>
                </div>
            </div>
        )
    }

    if (!user) return null

    if (!canManageProducts) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Only Super Admin and Operations Admin can manage product UOM conversions.
                    </p>
                    <button
                        onClick={() => router.push('/dashboard')}
                        className="w-full px-4 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors"
                    >
                        Back to Dashboard
                    </button>
                </div>
            </div>
        )
    }

    // ─── Render ───────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={handleSignOut} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-8 max-w-7xl mx-auto">
                    {/* Page Header */}
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={() => router.back()}
                            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                            title="Go Back"
                        >
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                                <Ruler className="text-primary-600" size={28} />
                                UOM Conversions
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">
                                Step 2 of 3 — Define unit-of-measure conversion factors
                            </p>
                        </div>
                    </div>

                    {/* Step Indicator */}
                    <div className="mb-6 flex items-center gap-2 text-sm flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-medium">
                            <CheckCircle size={14} />
                            Product Details
                        </span>
                        <span className="text-gray-300 dark:text-slate-600">→</span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium">
                            <span className="w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                            UOM Conversions
                        </span>
                        <span className="text-gray-300 dark:text-slate-600">→</span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-gray-500 font-medium">
                            <span className="w-5 h-5 rounded-full bg-gray-300 dark:bg-slate-600 text-white flex items-center justify-center text-xs font-bold">3</span>
                            Pricing
                        </span>
                    </div>

                    {/* Product Info Card */}
                    {productInfo && (
                        <div className="mb-6 p-4 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm">
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                                <div className="flex items-center gap-2">
                                    <Package size={16} className="text-gray-400" />
                                    <span className="text-gray-500 dark:text-gray-400">Product:</span>
                                    <span className="font-semibold text-gray-900 dark:text-white">{productInfo.product_name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-500 dark:text-gray-400">SKU:</span>
                                    <code className="px-2 py-0.5 bg-gray-100 dark:bg-slate-700 rounded text-xs font-mono text-gray-700 dark:text-gray-300">{productInfo.sku}</code>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Ruler size={16} className="text-gray-400" />
                                    <span className="text-gray-500 dark:text-gray-400">Base UOM:</span>
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs font-bold">
                                        {baseUomCode}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Status Messages */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3 animate-in fade-in duration-200">
                            <AlertCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
                            <div className="flex-1">
                                <p className="text-red-800 dark:text-red-200 font-medium">Error</p>
                                <p className="text-red-600 dark:text-red-300 text-sm mt-0.5">{error}</p>
                            </div>
                            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {success && (
                        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl flex items-start gap-3 animate-in fade-in duration-200">
                            <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={20} />
                            <div className="flex-1">
                                <p className="text-green-800 dark:text-green-200 font-medium">Success</p>
                                <p className="text-green-600 dark:text-green-300 text-sm mt-0.5">{success}</p>
                            </div>
                            <button onClick={() => setSuccess(null)} className="text-green-400 hover:text-green-600 transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                    )}

                    {/* Conversions Table Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">

                        {/* Card Header */}
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <RefreshCw size={20} className="text-primary-600" />
                                    Conversion Edges
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Define how different UOMs relate for this product (e.g. 1 CARTON = 12 PCS)
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={addRow}
                                disabled={saving}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-primary-700 dark:text-primary-300 bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-800 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus size={16} />
                                Add Row
                            </button>
                        </div>

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px]">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-slate-700">
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">#</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">From UOM</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">To UOM</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Multiplier</th>
                                        <th className="px-6 py-3 text-center text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider w-20">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                    {edges.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <RefreshCw size={32} className="text-gray-300 dark:text-slate-600" />
                                                    <p className="text-gray-400 dark:text-gray-500 text-sm">No conversion rows yet.</p>
                                                    <button
                                                        type="button"
                                                        onClick={addRow}
                                                        className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                                                    >
                                                        <Plus size={16} /> Add your first conversion
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}

                                    {edges.map((edge, idx) => {
                                        const rowNum = idx + 1
                                        const isSameUom = edge.from_uom_id && edge.to_uom_id && edge.from_uom_id === edge.to_uom_id
                                        const multNum = typeof edge.multiplier === 'string' ? parseFloat(edge.multiplier) : edge.multiplier
                                        const isBadMult = edge.multiplier !== '' && (isNaN(multNum) || multNum <= 0)

                                        return (
                                            <tr key={idx} className={`transition-colors ${isSameUom ? 'bg-red-50/50 dark:bg-red-900/10' : 'hover:bg-gray-50 dark:hover:bg-slate-700/30'}`}>
                                                {/* Row number */}
                                                <td className="px-6 py-3">
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-100 dark:bg-slate-700 text-xs font-bold text-gray-500 dark:text-gray-400">
                                                        {rowNum}
                                                    </span>
                                                </td>

                                                {/* From UOM */}
                                                <td className="px-6 py-3">
                                                    <select
                                                        value={edge.from_uom_id}
                                                        onChange={(e) => updateEdge(idx, 'from_uom_id', e.target.value)}
                                                        disabled={saving}
                                                        className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${isSameUom ? 'border-red-300 dark:border-red-700' : 'border-gray-300 dark:border-slate-600'}`}
                                                    >
                                                        <option value="">Select UOM</option>
                                                        {uoms.map(u => (
                                                            <option key={u.id} value={u.id}>{u.code}{u.name ? ` — ${u.name}` : ''}</option>
                                                        ))}
                                                    </select>
                                                </td>

                                                {/* To UOM */}
                                                <td className="px-6 py-3">
                                                    <select
                                                        value={edge.to_uom_id}
                                                        onChange={(e) => updateEdge(idx, 'to_uom_id', e.target.value)}
                                                        disabled={saving}
                                                        className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${isSameUom ? 'border-red-300 dark:border-red-700' : 'border-gray-300 dark:border-slate-600'}`}
                                                    >
                                                        <option value="">Select UOM</option>
                                                        {uoms.map(u => (
                                                            <option key={u.id} value={u.id}>{u.code}{u.name ? ` — ${u.name}` : ''}</option>
                                                        ))}
                                                    </select>
                                                    {isSameUom && (
                                                        <p className="text-[10px] text-red-500 mt-1">From and To must differ</p>
                                                    )}
                                                </td>

                                                {/* Multiplier */}
                                                <td className="px-6 py-3">
                                                    <input
                                                        type="number"
                                                        min={0}
                                                        step="any"
                                                        value={edge.multiplier}
                                                        onChange={(e) => updateEdge(idx, 'multiplier', e.target.value)}
                                                        placeholder="e.g. 12"
                                                        disabled={saving}
                                                        className={`w-full px-3 py-2 border rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors ${isBadMult ? 'border-red-300 dark:border-red-700' : 'border-gray-300 dark:border-slate-600'}`}
                                                    />
                                                    {isBadMult && (
                                                        <p className="text-[10px] text-red-500 mt-1">Must be &gt; 0</p>
                                                    )}
                                                </td>

                                                {/* Remove */}
                                                <td className="px-6 py-3 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => removeRow(idx)}
                                                        disabled={saving}
                                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Remove row"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Card Footer */}
                        <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <button
                                type="button"
                                onClick={addRow}
                                disabled={saving}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus size={16} />
                                Add Row
                            </button>

                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving || edges.length === 0}
                                className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="animate-spin" size={18} />
                                        Saving…
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Save Conversions
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Next Step Button — visible only after successful save */}
                    {success && (
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={() => router.push(`/catalog/products/${productId}/pricing`)}
                                className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors shadow-sm hover:shadow-md"
                            >
                                Next: Pricing
                                <ArrowRight size={18} />
                            </button>
                        </div>
                    )}

                    {/* Info panel */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="flex items-start gap-3">
                            <Ruler className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" size={20} />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                                <p className="font-medium mb-1">About UOM Conversions</p>
                                <ul className="list-disc pl-4 space-y-1 text-blue-600 dark:text-blue-400">
                                    <li>Each row defines a directional conversion: <strong>1 × From UOM = Multiplier × To UOM</strong>.</li>
                                    <li>Example: 1 CARTON = 12 PCS means the multiplier is <code className="text-xs bg-blue-100 dark:bg-blue-800/40 px-1.5 py-0.5 rounded font-mono">12</code>.</li>
                                    <li>The base UOM (<strong>{baseUomCode}</strong>) is set during product creation and cannot be changed here.</li>
                                    <li>Data is saved via the <code className="text-xs bg-blue-100 dark:bg-blue-800/40 px-1.5 py-0.5 rounded font-mono">upsert_product_uom_edges_v1</code> RPC — existing edges for this product will be replaced.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
