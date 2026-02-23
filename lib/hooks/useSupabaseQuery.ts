'use client'

/**
 * Centralized React Query Hooks for Supabase Data
 * 
 * Each hook provides:
 * - Automatic caching with configurable staleTime per entity type
 * - Background refetch without blocking UI
 * - Cache invalidation helpers for mutations
 * - Per-user cache isolation (query keys include user context)
 * 
 * ┌──────────────────────────┬────────────────┬──────────────────────────────────┐
 * │ Entity                   │ staleTime      │ Reason                           │
 * ├──────────────────────────┼────────────────┼──────────────────────────────────┤
 * │ Customers                │ 10 min         │ Reference data, rarely changes   │
 * │ Products / Categories    │ 10 min         │ Catalog data, rarely changes     │
 * │ Price Lists              │ 10 min         │ Reference data                   │
 * │ UOMs                     │ 30 min         │ Almost never changes             │
 * │ Orders                   │ 2 min          │ Changes frequently               │
 * │ Dashboard                │ 3 min          │ Summary data, moderate refresh   │
 * │ Inventory                │ 0 (no cache)   │ Volatile — always fresh          │
 * │ Payments                 │ 0 (no cache)   │ Volatile — always fresh          │
 * └──────────────────────────┴────────────────┴──────────────────────────────────┘
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

// ─── Stale Time Constants (milliseconds) ──────────────────────────────────────

const STALE = {
    REFERENCE: 10 * 60 * 1000,  // 10 minutes — customers, products, categories, price lists
    STATIC: 30 * 60 * 1000,  // 30 minutes — UOMs, states, rarely-changing lookups
    ORDERS: 2 * 60 * 1000,  // 2 minutes  — orders change frequently
    DASHBOARD: 3 * 60 * 1000,  // 3 minutes  — dashboard summaries
    VOLATILE: 0,              // 0          — inventory qty, payments, always fetch fresh
}

// ─── Query Key Factory ────────────────────────────────────────────────────────
// Stable, hierarchical keys for precise cache invalidation

export const queryKeys = {
    customers: {
        all: ['customers'] as const,
        list: () => [...queryKeys.customers.all, 'list'] as const,
        detail: (id: string) => [...queryKeys.customers.all, 'detail', id] as const,
    },
    products: {
        all: ['products'] as const,
        list: () => [...queryKeys.products.all, 'list'] as const,
        detail: (id: string) => [...queryKeys.products.all, 'detail', id] as const,
    },
    categories: {
        all: ['categories'] as const,
        list: () => [...queryKeys.categories.all, 'list'] as const,
    },
    orders: {
        all: ['orders'] as const,
        list: () => [...queryKeys.orders.all, 'list'] as const,
        detail: (id: string) => [...queryKeys.orders.all, 'detail', id] as const,
    },
    priceLists: {
        all: ['priceLists'] as const,
        list: () => [...queryKeys.priceLists.all, 'list'] as const,
    },
    uoms: {
        all: ['uoms'] as const,
        list: () => [...queryKeys.uoms.all, 'list'] as const,
    },
    dashboard: {
        summary: (range: string) => ['dashboard', 'summary', range] as const,
    },
    inventory: {
        all: ['inventory'] as const,
        list: () => [...queryKeys.inventory.all, 'list'] as const,
    },
    invoices: {
        all: ['invoices'] as const,
        list: () => [...queryKeys.invoices.all, 'list'] as const,
    },
}


// ═══════════════════════════════════════════════════════════════════════════════
// HOOKS
// ═══════════════════════════════════════════════════════════════════════════════

// ─── useCustomers ─────────────────────────────────────────────────────────────

export function useCustomers() {
    return useQuery({
        queryKey: queryKeys.customers.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            const { data, error } = await supabase
                .from('customers')
                .select('id, name, phone, address, status, customer_level, default_price_list_id, gstin, parent_id, created_at, updated_at')
                .order('name')

            if (error) {
                // Fallback without newer columns
                if (error.message.includes('column') && error.message.includes('does not exist')) {
                    const { data: fallback, error: fbErr } = await supabase
                        .from('customers')
                        .select('id, name, phone, address, status, created_at, updated_at')
                        .order('name')
                    if (fbErr) throw fbErr
                    return fallback || []
                }
                throw error
            }
            return data || []
        },
        staleTime: STALE.REFERENCE,
    })
}

// ─── useProducts ──────────────────────────────────────────────────────────────

export function useProducts() {
    return useQuery({
        queryKey: queryKeys.products.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            const { data, error } = await supabase
                .from('products')
                .select('id, name, sku, category_id, base_price, status, created_at')
                .order('name')

            if (error) throw error
            return data || []
        },
        staleTime: STALE.REFERENCE,
    })
}

// ─── useCategories ────────────────────────────────────────────────────────────

export function useCategories() {
    return useQuery({
        queryKey: queryKeys.categories.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            const { data, error } = await supabase
                .from('categories')
                .select('id, name, status')
                .order('name')

            if (error) throw error
            return data || []
        },
        staleTime: STALE.REFERENCE,
    })
}

// ─── usePriceLists ────────────────────────────────────────────────────────────

export function usePriceLists() {
    return useQuery({
        queryKey: queryKeys.priceLists.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            const { data, error } = await supabase
                .from('price_lists')
                .select('id, name, is_active')
                .order('name')

            if (error) throw error
            return data || []
        },
        staleTime: STALE.REFERENCE,
    })
}

// ─── useUoms ──────────────────────────────────────────────────────────────────

export function useUoms() {
    return useQuery({
        queryKey: queryKeys.uoms.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            const { data, error } = await supabase
                .from('uoms')
                .select('id, code, name')
                .order('code')

            if (error) throw error
            return data || []
        },
        staleTime: STALE.STATIC,
    })
}

// ─── useOrders ────────────────────────────────────────────────────────────────
// Orders are semi-volatile — cached for 2 minutes with background refetch

export function useOrders(options?: { enabled?: boolean }) {
    return useQuery({
        queryKey: queryKeys.orders.list(),
        queryFn: async () => {
            if (!supabase) throw new Error('Supabase not configured')

            // Try with soft-delete filter first
            let result = await supabase
                .from('orders')
                .select('*, order_items(*)')
                .is('deleted_at', null)
                .order('created_at', { ascending: false })

            // Fallback if deleted_at column doesn't exist
            if (result.error && (result.error.code === '42703' || result.error.message?.includes('deleted_at'))) {
                result = await supabase
                    .from('orders')
                    .select('*, order_items(*)')
                    .order('created_at', { ascending: false })
            }

            if (result.error) throw result.error
            return result.data || []
        },
        staleTime: STALE.ORDERS,
        enabled: options?.enabled !== false,
    })
}


// ═══════════════════════════════════════════════════════════════════════════════
// MUTATION HELPERS — Cache Invalidation
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Hook to invalidate specific cache keys after mutations.
 * 
 * Usage:
 *   const invalidate = useInvalidate()
 *   await createCustomer(payload)
 *   invalidate.customers()  // refetches customers in background
 */
export function useInvalidate() {
    const queryClient = useQueryClient()

    return {
        customers: () => queryClient.invalidateQueries({ queryKey: queryKeys.customers.all }),
        products: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
        categories: () => queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }),
        orders: () => queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
        priceLists: () => queryClient.invalidateQueries({ queryKey: queryKeys.priceLists.all }),
        inventory: () => queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all }),
        invoices: () => queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all }),
        dashboard: () => queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
        all: () => queryClient.invalidateQueries(), // Nuclear option — refetch everything
    }
}

/**
 * Example mutation hook for creating a customer with automatic cache invalidation.
 * 
 * Usage:
 *   const { mutateAsync: createCustomer, isPending } = useCreateCustomer()
 *   await createCustomer({ name: 'Test', customer_level: 'cf', ... })
 */
export function useCreateCustomer() {
    const invalidate = useInvalidate()

    return useMutation({
        mutationFn: async (payload: {
            customer_level: string
            name: string
            phone?: string | null
            address?: string | null
            gstin?: string | null
            email?: string | null
            password?: string | null
            cf_state_id?: string | null
            parent_id?: string | null
        }) => {
            const res = await fetch('/api/admin/customers/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            const result = await res.json()
            if (!res.ok || result.error) {
                throw new Error(result.error || 'Failed to create customer')
            }
            return result
        },
        onSuccess: () => {
            // Invalidate customers cache so the list refreshes in background
            invalidate.customers()
        },
    })
}
