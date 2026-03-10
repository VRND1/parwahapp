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
    product_subcategories?: { id: string; name: string }[]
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
    const [subcategories, setSubcategories] = useState<string[]>([])
    const [newSubcategory, setNewSubcategory] = useState('')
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
                .select('*, product_subcategories(id, name)')
                .order('name')

            if (error) {
                // If table doesn't exist yet, gracefully fallback
                if (error.code === '42P01' || error.message?.includes('product_subcategories')) {
                    const fallback = await supabase.from('product_categories').select('*').order('name')
                    if (fallback.error) throw fallback.error
                    setCategories(fallback.data || [])
                } else {
                    throw error
                }
            } else {
                setCategories(data || [])
            }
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
            let categoryId = editingCategory?.id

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
                const { data, error } = await supabase
                    .from('product_categories')
                    .insert([{
                        name: categoryName.trim(),
                        gst_percent: parseFloat(categoryGst) || 0
                    }])
                    .select()
                    .single()

                if (error) throw error
                categoryId = data.id
            }

            // Sync subcategories if product_subcategories table exists
            if (categoryId) {
                try {
                    // Get existing
                    const { data: existingSubs, error: subErr } = await supabase
                        .from('product_subcategories')
                        .select('id, name')
                        .eq('category_id', categoryId)

                    if (existingSubs && !subErr) {
                        const existingNames = existingSubs.map(s => s.name)
                        const namesToAdd = subcategories.filter(s => !existingNames.includes(s))
                        const namesToRemove = existingNames.filter(name => !subcategories.includes(name))

                        // Remove deleted
                        if (namesToRemove.length > 0) {
                            await supabase.from('product_subcategories')
                                .delete()
                                .eq('category_id', categoryId)
                                .in('name', namesToRemove)
                        }

                        // Add new
                        if (namesToAdd.length > 0) {
                            await supabase.from('product_subcategories')
                                .insert(namesToAdd.map(name => ({ category_id: categoryId, name })))
                        }
                    } else if (subErr && !subErr.message?.includes('does not exist')) {
                        console.error('Subcategories fetch error:', subErr)
                    }
                } catch (e: any) {
                    if (process.env.NODE_ENV !== 'production') console.log('Skipping subcategories sync, table might not exist yet', e.message)
                }
            }

            await fetchCategories()
            closeModal()
        } catch (error: any) {
            setModalError(error.message || 'Failed to save category')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async (categoryId: string, categoryName: string) => {
        if (!window.confirm(`Are you sure you want to delete the category "${categoryName}"? This action cannot be undone.`)) {
            return
        }
        if (!supabase) return

        try {
            const { error } = await supabase
                .from('product_categories')
                .delete()
                .eq('id', categoryId)

            if (error) {
                if (error.code === '23503') { // Foreign key constraint violation
                    alert('Cannot delete this category because there are products associated with it.')
                } else {
                    throw error
                }
            } else {
                await fetchCategories()
                if (editingCategory?.id === categoryId) {
                    closeModal()
                }
            }
        } catch (error: any) {
            alert(error.message || 'Failed to delete category')
        }
    }

    const openModal = (category?: Category) => {
        if (category) {
            setEditingCategory(category)
            setCategoryName(category.name)
            setCategoryGst(category.gst_percent?.toString() || '18')
            setSubcategories(category.product_subcategories?.map(s => s.name) || [])
        } else {
            setEditingCategory(null)
            setCategoryName('')
            setCategoryGst('18')
            setSubcategories([])
        }
        setNewSubcategory('')
        setModalError('')
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setIsModalOpen(false)
        setEditingCategory(null)
        setCategoryName('')
        setSubcategories([])
        setNewSubcategory('')
        setModalError('')
    }

    const filteredCategories = categories.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-50">
            <Sidebar userRole={profile?.role} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="sidebar-offset transition-all duration-300">
                <Header userEmail={user.email} onSignOut={async () => { await signOut(); router.push('/login') }} onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="p-4 md:p-8 w-full">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                                <Layers className="text-primary-600" />
                                Manage Categories
                            </h1>
                            <p className="text-gray-500 text-sm mt-1">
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
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-gray-200 flex gap-4">
                            <div className="relative flex-1 max-w-md">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search categories..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all"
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
                            <div className="divide-y divide-gray-200">
                                {filteredCategories.map((cat) => (
                                    <div key={cat.id} className="p-4 flex items-center justify-between hover:bg-gray-50 :bg-slate-700/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600">
                                                <Layers size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">{cat.name}</h3>
                                                <p className="text-xs text-gray-500 mt-0.5">
                                                    GST: {cat.gst_percent || 18}%
                                                    {cat.product_subcategories && cat.product_subcategories.length > 0 &&
                                                        ` • Subcategories: ${cat.product_subcategories.length}`
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center">
                                            <button
                                                onClick={() => openModal(cat)}
                                                className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-gray-100 transition-colors"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(cat.id, cat.name)}
                                                className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors ml-1"
                                                title="Delete Category"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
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
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">
                                {editingCategory ? 'Edit Category' : 'New Category'}
                            </h2>
                            <button onClick={closeModal} className="text-gray-400 hover:text-gray-600 :text-gray-200">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6">
                            {modalError && (
                                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex gap-2">
                                    <AlertCircle size={16} className="mt-0.5" />
                                    {modalError}
                                </div>
                            )}
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category Name
                            </label>
                            <input
                                type="text"
                                value={categoryName}
                                onChange={(e) => setCategoryName(e.target.value)}
                                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="e.g. Confectionery"
                                autoFocus
                            />
                            <label className="block text-sm font-medium text-gray-700 mt-4 mb-2">
                                GST Percentage (%)
                            </label>
                            <input
                                type="number"
                                value={categoryGst}
                                onChange={(e) => setCategoryGst(e.target.value)}
                                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="e.g. 18"
                            />

                            <label className="block text-sm font-medium text-gray-700 mt-6 mb-2">
                                Sub-Categories
                            </label>
                            <div className="flex gap-2 mb-2">
                                <input
                                    type="text"
                                    value={newSubcategory}
                                    onChange={(e) => setNewSubcategory(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault()
                                            if (newSubcategory.trim() && !subcategories.includes(newSubcategory.trim())) {
                                                setSubcategories([...subcategories, newSubcategory.trim()])
                                                setNewSubcategory('')
                                            }
                                        }
                                    }}
                                    className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm"
                                    placeholder="Add sub-category and press Enter"
                                />
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (newSubcategory.trim() && !subcategories.includes(newSubcategory.trim())) {
                                            setSubcategories([...subcategories, newSubcategory.trim()])
                                            setNewSubcategory('')
                                        }
                                    }}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 :bg-slate-600 transition-colors"
                                >
                                    Add
                                </button>
                            </div>

                            {subcategories.length > 0 ? (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {subcategories.map(sub => (
                                        <div key={sub} className="flex items-center gap-1 bg-primary-50 text-primary-700 px-3 py-1.5 rounded-full text-sm font-medium border border-primary-100">
                                            {sub}
                                            <button
                                                type="button"
                                                onClick={() => setSubcategories(subcategories.filter(s => s !== sub))}
                                                className="hover:text-primary-900 :text-primary-200 ml-1 rounded-full p-0.5 hover:bg-primary-100 :bg-primary-800 transition-colors"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 mb-2 mt-2 italic">No sub-categories added yet.</p>
                            )}
                        </div>
                        <div className="px-6 py-4 bg-gray-50 flex justify-between items-center">
                            {editingCategory ? (
                                <button
                                    onClick={() => handleDelete(editingCategory.id, editingCategory.name)}
                                    className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                    <Trash2 size={16} /> Delete
                                </button>
                            ) : (
                                <div></div>
                            )}
                            <div className="flex gap-3">
                                <button
                                    onClick={closeModal}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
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
                </div>
            )}
        </div>
    )
}
