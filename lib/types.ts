// Type definitions for Orders, Order Items, Inventory, and Payments
// These types match the Supabase database schema

export interface Order {
  id: string
  user_id: string
  status: 'pending' | 'processing' | 'dispatched' | 'completed' | 'cancelled'
  total_amount: number
  created_at: string
  updated_at?: string
}

export interface OrderItem {
  id: string
  order_id: string
  product_name: string
  quantity: number
  unit_price: number
  total_price: number
  status: 'pending' | 'processing' | 'dispatched' | 'completed' | 'cancelled'
  created_at: string
  updated_at?: string
}

export interface Inventory {
  id: string
  product_name: string
  current_stock: number
  unit: string
  last_updated: string
  created_at?: string
}

export interface InventoryTransaction {
  id: string
  inventory_id: string
  transaction_type: 'in' | 'out' | 'adjustment'
  quantity: number
  notes?: string
  created_by: string
  created_at: string
}

export interface Payment {
  id: string
  order_id: string
  amount: number
  payment_method: string
  status: 'pending' | 'completed' | 'failed'
  created_at: string
  updated_at?: string
}

// Extended types for UI display
export interface OrderWithItems extends Order {
  order_items: OrderItem[]
  total_quantity: number
}

export interface InventoryWithTransactions extends Inventory {
  transactions?: InventoryTransaction[]
}

