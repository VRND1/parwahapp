'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, signOut } from '@/lib/auth'
import { supabase } from '@/lib/supabase'
import { Sidebar } from '@/app/components/dashboard/Sidebar'
import { Header } from '@/app/components/dashboard/Header'
import {
    Layers,
    Plus,
    Search,
    Loader2,
    Edit2,
    Trash2,
    CheckCircle,
    AlertCircle,
    X
} from 'lucide-react'

interface Category {
    id: string
    name: string
    is_active: boolean
    gst_percent: number
    product_count?: number
}

export default function ManageCategoriesPage() {
    const { user, profile } = useAuth()
    const router = useRouter()
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    // Data
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')

    // Edit/Add Modal
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [categoryName, setCategoryName] = useState('')
    const [categoryGst, setCategoryGst] = useState('18')
    const [modalError, setModalError] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        if (user) fetchCategories()
    }, [user])

    const fetchCategories = async () => {
        if (!supabase) return

        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('product_categories')
                .select('*')
                .order('name')

            if (error) throw error
            setCategories(data || [])
        } catch (error) {
            console.error('Error fetching categories:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async () => {
        if (!categoryName.trim()) {
            setModalError('Category name is required')
            return
        }

        if (!supabase) {
            setModalError('Database client is not initialized')
            return
        }

        setSaving(true)
        setModalError('')

        try {
            if (editingCategory) {
                // Update
                const { error } = await supabase
                    .from('product_categories')
                    .update({ 
                        name: categoryName.trim(),
                        gst_percent: parseFloat(categoryGst) || 0
                    })
                    .eq('id', editingCategory.id)

                if (error) throw error
            } else {
                // Create
                const { error } = await supabase
                    .from('product_categories')
                    .insert([{ 
                        name: categoryName.trim(),
                        gst_percent: parseFloat(categoryGst) || 0
                    }])

                if (error) throw error
            }

            await fetchCategories()
            closeModal()
        } catch (error: any) {
            setModalError(error.message || 'Failed to save category')
        } finally {
            setSaving(false)
        }
    }

    const openModal = (category?: Category) => {
        if (category) {
            setEditingCategory(category)
            setCategoryName(category.name)
            setCategoryGst(category.gst_percent?.toString() || '18')
        } else {
            setEditingCategory(null)
            setCategoryName('')
            setCategoryGst('18')
        }
        setModalError('')
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setEditingCategory(null)
        setCategoryName('')
        setModalError('')
    }

    const filteredCategories = categories.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-8 w-full">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Layers className="text-primary-600" />
                                Manage Categories
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                                Create and organize product categories
                            </p>
                        </div>
                        <button
                            onClick={() => openModal()}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                        >
                            <Plus size={18} />
                            Add Category
                        </button>
                    </div>

                    {/* Search & List */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex gap-4">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search categories..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="p-12 text-center text-gray-500">
                                <Loader2 className="animate-spin mx-auto mb-2" />
                                Loading...
                            </div>
                        ) : filteredCategories.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">
                                No categories found.
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filteredCategories.map((cat) => (
                                    <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400">
                                                <Layers size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900 dark:text-white">{cat.name}</h3>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">GST: {cat.gst_percent || 18}%</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => openModal(cat)}
                                            className="p-2 text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                {editingCategory ? 'Edit Category' : 'New Category'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            {modalError && (
                                <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 text-sm rounded-lg flex gap-2">
                                    <AlertCircle size={16} className="mt-0.5" />
                                    {modalError}
                                </div>
                            )}
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Category Name
                            </label>
                            <input
                                type="text"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="e.g. Confectionery"
                                autoFocus
                            />
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mt-4 mb-2">
                                GST Percentage (%)
                            </label>
                            <input
                                type="number"
                                value={categoryGst}
                                onChange={(e) => setCategoryGst(e.target.value)}
                                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="e.g. 18"
                            />
                        </div>
                        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end gap-3">
                            <button
                                onClick={closeModal}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="px-4 py-2 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg flex items-center gap-2 disabled:opacity-50"
                            >
                                {saving ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle size={16} />}
                                Save Category
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
