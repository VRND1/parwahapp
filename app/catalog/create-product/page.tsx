'use client'

/**
 * Catalog → Create Product
 * Route: /catalog/create-product
 *
 * Creates a new product via the `create_product_with_setup_v1` RPC.
 * Follows the same direct supabase.rpc() calling convention and
 * error-handling style used across the project (orders, payments, etc).
 */

import { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, isSupabaseConfigured } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '@/app/components/dashboard/Sidebar'
import { Header } from '@/app/components/dashboard/Header'
import { signOut } from '@/lib/auth'
import {
    Package,
    Plus,
    AlertCircle,
    CheckCircle,
    X,
    Loader2,
    ArrowLeft,
    Tag,
    Hash,
    ToggleLeft,
    ToggleRight,
    Layers,
    Ruler,
    FileText,
    ShieldCheck
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────
interface Category {
    id: string
    name: string
}

interface UOM {
    id: string
    code: string
    name?: string
}

// ─── Page Component ───────────────────────────────────────────────────
export default function CreateProductPage() {
    const { user, profile, loading: authLoading } = useAuth()
    const router = useRouter()

    // Layout
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Data for dropdowns
    const [categories, setCategories] = useState<Category[]>([])
    const [uoms, setUoms] = useState<UOM[]>([])
    const [loadingData, setLoadingData] = useState(true)

    // Form fields
    const [selectedCategoryId, setSelectedCategoryId] = useState('')
    const [sku, setSku] = useState('')
    const [productName, setProductName] = useState('')
    const [gstPercent, setGstPercent] = useState<number>(5)
    const [selectedUomId, setSelectedUomId] = useState('')
    const [hsnSac, setHsnSac] = useState('')
    const [isActive, setIsActive] = useState(true)

    // Submission state
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)

    // Refs
    const mountedRef = useRef(true)
    const fetchedRef = useRef(false)

    // Role check
    const canCreateProducts = useMemo(() =>
        ['superadmin', 'operations_admin'].includes(profile?.role || ''),
        [profile?.role]
    )

    // ─── Fetch dropdown data ─────────────────────────────────────────────
    const fetchDropdownData = useCallback(async () => {
        if (!supabase || fetchedRef.current) return

        fetchedRef.current = true
        setLoadingData(true)

        try {
            // Fetch categories
            const { data: catData, error: catError } = await supabase
                .from('product_categories')
                .select('id, name')
                .order('name')

            if (catError) {
                console.error('Error fetching categories:', catError)
                if (mountedRef.current) {
                    setError(`Failed to load categories: ${catError.message}`)
                }
            } else if (mountedRef.current) {
                setCategories(catData || [])
            }

            // Fetch UOMs
            const { data: uomData, error: uomError } = await supabase
                .from('uoms')
                .select('id, code, name')
                .order('code')

            if (uomError) {
                console.error('Error fetching UOMs:', uomError)
                if (mountedRef.current) {
                    setError(`Failed to load UOMs: ${uomError.message}`)
                }
            } else if (mountedRef.current) {
                setUoms(uomData || [])
            }
        } catch (err: any) {
            console.error('Error fetching dropdown data:', err)
            if (mountedRef.current) {
                setError(err.message || 'Failed to load form data')
            }
        } finally {
            if (mountedRef.current) {
                setLoadingData(false)
            }
        }
    }, [])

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
            fetchDropdownData()
        }

        return () => {
            mountedRef.current = false
        }
    }, [user, profile, authLoading, router, fetchDropdownData])

    // ─── Handle submit ────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!supabase) {
            setError('Supabase client is not available')
            return
        }

        // Validate
        if (!selectedCategoryId) {
            setError('Please select a category')
            return
        }
        if (!sku.trim()) {
            setError('SKU is required')
            return
        }
        if (!productName.trim()) {
            setError('Product name is required')
            return
        }
        if (!selectedUomId) {
            setError('Please select a base UOM')
            return
        }

        setError(null)
        setSuccess(null)
        setSubmitting(true)

        try {
            const { data, error: rpcError } = await supabase.rpc('create_product_with_setup_v1', {
                p_category_id: selectedCategoryId,
                p_sku: sku.trim(),
                p_product_name: productName.trim(),
                p_gst_percent: gstPercent,
                p_base_uom_id: selectedUomId,
                p_hsn_sac: hsnSac.trim() || null,
                p_is_active: isActive
            })

            if (rpcError) {
                console.error('[RPC create_product_with_setup_v1] Error:', {
                    code: rpcError.code,
                    message: rpcError.message,
                    details: (rpcError as any).details,
                    hint: (rpcError as any).hint
                })

                // Parse error message for user-friendly feedback
                let errorMessage = 'Failed to create product'
                const errorMsg = rpcError?.message || String(rpcError)

                if (errorMsg) {
                    if (rpcError.code === 'PGRST202' || errorMsg.includes('does not exist') || errorMsg.includes('Could not find the function')) {
                        errorMessage = 'The create_product_with_setup_v1 RPC function is not available in the database. Please contact the administrator.'
                    } else if (errorMsg.includes('duplicate') || errorMsg.includes('unique') || errorMsg.includes('already exists')) {
                        errorMessage = `A product with this SKU already exists. Please use a different SKU.`
                    } else if (errorMsg.includes('permission') || errorMsg.includes('denied') || rpcError.code === '42501') {
                        errorMessage = 'Access denied: You do not have permission to create products.'
                    } else if (errorMsg.includes('category') || errorMsg.includes('not found')) {
                        errorMessage = 'Invalid category or configuration: ' + errorMsg
                    } else {
                        errorMessage = errorMsg
                    }
                }

                if (mountedRef.current) {
                    setError(errorMessage)
                }
                return
            }

            // Success
            const productId = data?.product_id || data?.id || (typeof data === 'string' ? data : JSON.stringify(data))

            if (mountedRef.current) {
                setSuccess(`Product created successfully! Product ID: ${productId}`)

                // Reset form
                setSelectedCategoryId('')
                setSku('')
                setProductName('')
                setGstPercent(5)
                setSelectedUomId('')
                setHsnSac('')
                setIsActive(true)
            }
        } catch (err: any) {
            // Suppress browser-extension errors
            if (err?.message && (
                err.message.includes('disconnected port') ||
                err.message.includes('proxy.js') ||
                err.message.includes('backendManager.js')
            )) {
                return
            }

            console.error('Error in handleSubmit:', err)
            if (mountedRef.current) {
                setError(err.message || 'An unexpected error occurred')
            }
        } finally {
            if (mountedRef.current) {
                setSubmitting(false)
            }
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
                    <p className="text-gray-500 dark:text-gray-400">Loading product form...</p>
                </div>
            </div>
        )
    }

    if (!user) return null

    if (!canCreateProducts) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 p-4">
                <div className="max-w-md w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="text-red-600" size={32} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Only Super Admin and Operations Admin can create products.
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
                                <Package className="text-primary-600" size={28} />
                                Create Product
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">
                                Add a new product to the catalog via pricing engine setup
                            </p>
                        </div>
                    </div>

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

                    {/* Form Card */}
                    <form onSubmit={handleSubmit}>
                        <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">

                            {/* Card Header */}
                            <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                    <Plus size={20} className="text-primary-600" />
                                    Product Details
                                </h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                    Fields marked with <span className="text-red-500">*</span> are required
                                </p>
                            </div>

                            {/* Card Body */}
                            <div className="p-6 md:p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">

                                    {/* Category */}
                                    <div>
                                        <label htmlFor="category" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Layers size={16} className="text-gray-400" />
                                            Category <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            id="category"
                                            value={selectedCategoryId}
                                            onChange={(e) => setSelectedCategoryId(e.target.value)}
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <option value="">— Select Category —</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* SKU */}
                                    <div>
                                        <label htmlFor="sku" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Hash size={16} className="text-gray-400" />
                                            SKU <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            id="sku"
                                            type="text"
                                            value={sku}
                                            onChange={(e) => setSku(e.target.value.toUpperCase())}
                                            placeholder="e.g. CONF-001"
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed font-mono transition-colors"
                                        />
                                    </div>

                                    {/* Product Name */}
                                    <div>
                                        <label htmlFor="productName" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Tag size={16} className="text-gray-400" />
                                            Product Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            id="productName"
                                            type="text"
                                            value={productName}
                                            onChange={(e) => setProductName(e.target.value)}
                                            placeholder="e.g. Choco Eclairs 200g"
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        />
                                    </div>

                                    {/* GST Percent */}
                                    <div>
                                        <label htmlFor="gstPercent" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <FileText size={16} className="text-gray-400" />
                                            GST Percent <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            id="gstPercent"
                                            type="number"
                                            min={0}
                                            max={28}
                                            step={0.01}
                                            value={gstPercent}
                                            onChange={(e) => setGstPercent(parseFloat(e.target.value) || 0)}
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        />
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Common values: 0, 5, 12, 18, 28</p>
                                    </div>

                                    {/* Base UOM */}
                                    <div>
                                        <label htmlFor="baseUom" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <Ruler size={16} className="text-gray-400" />
                                            Base UOM <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            id="baseUom"
                                            value={selectedUomId}
                                            onChange={(e) => setSelectedUomId(e.target.value)}
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <option value="">— Select Base UOM —</option>
                                            {uoms.map(uom => (
                                                <option key={uom.id} value={uom.id}>
                                                    {uom.code}{uom.name ? ` — ${uom.name}` : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* HSN / SAC */}
                                    <div>
                                        <label htmlFor="hsnSac" className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            <FileText size={16} className="text-gray-400" />
                                            HSN / SAC Code
                                        </label>
                                        <input
                                            id="hsnSac"
                                            type="text"
                                            value={hsnSac}
                                            onChange={(e) => setHsnSac(e.target.value)}
                                            placeholder="e.g. 17049020"
                                            disabled={submitting}
                                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:opacity-50 disabled:cursor-not-allowed font-mono transition-colors"
                                        />
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Optional – used in invoices for GST classification</p>
                                    </div>

                                </div>

                                {/* Is Active toggle — full width below the grid */}
                                <div className="mt-6 flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-xl border border-gray-200 dark:border-slate-600">
                                    <div>
                                        <label htmlFor="isActive" className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer">
                                            Product Active Status
                                        </label>
                                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                            Inactive products won't appear in order forms
                                        </p>
                                    </div>
                                    <button
                                        id="isActive"
                                        type="button"
                                        onClick={() => setIsActive(!isActive)}
                                        disabled={submitting}
                                        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${isActive
                                            ? 'bg-green-500'
                                            : 'bg-gray-300 dark:bg-slate-500'
                                            }`}
                                        aria-pressed={isActive}
                                    >
                                        <span
                                            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${isActive ? 'translate-x-5' : 'translate-x-0'
                                                }`}
                                        />
                                    </button>
                                </div>
                            </div>

                            {/* Card Footer / Actions */}
                            <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex flex-col sm:flex-row items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => router.back()}
                                    disabled={submitting}
                                    className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting || !selectedCategoryId || !sku.trim() || !productName.trim() || !selectedUomId}
                                    className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="animate-spin" size={18} />
                                            Creating Product...
                                        </>
                                    ) : (
                                        <>
                                            <Plus size={18} />
                                            Create Product
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Info panel */}
                    <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                        <div className="flex items-start gap-3">
                            <Package className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" size={20} />
                            <div className="text-sm text-blue-700 dark:text-blue-300">
                                <p className="font-medium mb-1">How it works</p>
                                <ul className="list-disc pl-4 space-y-1 text-blue-600 dark:text-blue-400">
                                    <li>The <code className="text-xs bg-blue-100 dark:bg-blue-800/40 px-1.5 py-0.5 rounded font-mono">create_product_with_setup_v1</code> RPC creates the product record and sets up the pricing engine in one atomic transaction.</li>
                                    <li>The product will be linked to the selected category and base UOM automatically.</li>
                                    <li>After creation you can configure price list entries, UOM conversions, and inventory items from other screens.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
