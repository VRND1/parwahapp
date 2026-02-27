# 📦 Customer App Update — Add "My Inventory / My Stock" Feature

> **Give this entire document to the developer building the customer app.**
> **This is an addition to the existing `CUSTOMER_APP_PROMPT.md`** — all existing features (login, catalog, cart, orders, profile) remain unchanged. This document describes NEW features to add.

---

## 🎯 What Changed (Backend — Already Done)

The admin panel now supports **multi-level inventory tracking**. When an order is dispatched to a customer, stock is automatically added to that customer's inventory in a new `customer_inventory` table. The customer app needs to display this stock to logged-in customers.

### New Database Tables & Columns

#### `customer_inventory` table (NEW)
```sql
id              UUID (PK)
customer_id     UUID (FK → customers.id, NOT NULL)
product_id      UUID (FK → products.id, NOT NULL)
sku             TEXT (NOT NULL)         — product SKU, e.g. "VINSA-ECLAIR-CHOC"
product_name    TEXT (NOT NULL)         — product display name
quantity        INTEGER (NOT NULL, ≥ 0) — current stock in base unit (PCS)
created_at      TIMESTAMPTZ
updated_at      TIMESTAMPTZ

UNIQUE (customer_id, product_id)  — one row per customer per product
```

**How it works:**
- When admin dispatches an order → trigger **automatically** adds stock to the customer's `customer_inventory`
- When admin reverses a dispatch → trigger **automatically** subtracts stock
- Customers do NOT insert/update/delete this table — it's managed entirely by the admin dispatch flow
- Customers can only **read** their own rows (RLS policy is already active)

#### `customers.parent_id` column (NEW)
```sql
parent_id   UUID (FK → customers.id, nullable)
```

This links customers in a supply chain hierarchy:
- **C&F** → `parent_id = NULL` (gets stock from superadmin)
- **SS** → `parent_id = <their C&F customer UUID>`
- **DBR** → `parent_id = <their SS customer UUID>`

---

## 🔒 RLS Policies (Already Active — No Action Needed)

These policies are already created in the database:

```sql
-- Admins can view all customer inventories
CREATE POLICY admins_view_all_customer_inventory ON customer_inventory
  FOR SELECT USING (is_admin_role());

-- Admins can modify customer inventory (for trigger operations)
CREATE POLICY admins_modify_customer_inventory ON customer_inventory
  FOR ALL USING (is_admin_role());

-- ⭐ Customers can ONLY view their OWN inventory
CREATE POLICY customers_view_own_inventory ON customer_inventory
  FOR SELECT USING (
    customer_id IN (
      SELECT id FROM customers WHERE auth_user_id = auth.uid()
    )
  );
```

**Result:** When a customer queries `customer_inventory` using the Supabase anon key, they automatically only see their own rows. No filtering needed in the app.

---

## 📱 NEW SCREENS TO BUILD

### Screen 8: My Inventory / My Stock 🆕

**This is the main new feature.** A screen showing the customer's current stock balance.

#### Supabase Query — Fetch Customer Inventory

```typescript
// Step 1: Get the customer's ID from the auth context
// (You should already have this from login: profile.customer_id → customers.id)

const customerId = authContext.customer.id  // UUID of the logged-in customer

// Step 2: Fetch their inventory
const { data: inventory, error } = await supabase
  .from('customer_inventory')
  .select('id, product_id, sku, product_name, quantity, updated_at')
  .eq('customer_id', customerId)
  .gt('quantity', 0)       // Only show products with stock > 0
  .order('product_name')

if (error) {
  // Handle error — if table doesn't exist yet, show empty state
  if (error.code === '42P01' || error.message?.includes('does not exist')) {
    // Table not created yet — show "No stock" message
    return []
  }
  console.error('Error fetching inventory:', error)
}
```

#### Enriching with Category Names

```typescript
// Step 3: Get category names for grouping
if (inventory && inventory.length > 0) {
  const productIds = inventory.map(item => item.product_id)

  const { data: products } = await supabase
    .from('products')
    .select('id, category_id')
    .in('id', productIds)

  // Get unique category IDs
  const categoryIds = [...new Set(products?.map(p => p.category_id).filter(Boolean))]

  const { data: categories } = await supabase
    .from('product_categories')
    .select('id, name')
    .in('id', categoryIds)

  // Build lookup maps
  const categoryMap = {}   // categoryId → categoryName
  categories?.forEach(c => { categoryMap[c.id] = c.name })

  const productCatMap = {} // productId → categoryName
  products?.forEach(p => {
    productCatMap[p.id] = p.category_id ? categoryMap[p.category_id] : 'Uncategorized'
  })

  // Enrich inventory with category names
  const enrichedInventory = inventory.map(item => ({
    ...item,
    category_name: productCatMap[item.product_id] || 'Uncategorized'
  }))
}
```

#### What to Display on Screen

```
┌──────────────────────────────────────────────┐
│  📦 My Stock                    🔄 Refresh   │
│                                              │
│  ┌──────────────────────────────────────┐    │
│  │ 📊 Total: 45,200 PCS  │ 12 Products │    │
│  └──────────────────────────────────────┘    │
│                                              │
│  🔍 Search products...                       │
│                                              │
│  ▼ Confectionery (5 items)                   │
│  ┌──────────────────────────────────────┐    │
│  │ Vinsa Chocolate Eclair               │    │
│  │ SKU: VINSA-ECLAIR-CHOC               │    │
│  │ Stock: 3,520 PCS          23 Feb '26 │    │
│  ├──────────────────────────────────────┤    │
│  │ Vinsa Mango Toffee                   │    │
│  │ SKU: VINSA-MANGO-TOFF               │    │
│  │ Stock: 7,040 PCS          22 Feb '26 │    │
│  └──────────────────────────────────────┘    │
│                                              │
│  ▼ Battery (3 items)                         │
│  ┌──────────────────────────────────────┐    │
│  │ Magic Cell AA Battery                │    │
│  │ SKU: MC-AA-BATT                      │    │
│  │ Stock: 5,000 PCS          20 Feb '26 │    │
│  └──────────────────────────────────────┘    │
│                                              │
│  ──────────────────────────────────────────  │
│  🏠 Home │ 📦 Stock │ 🛒 Cart │ 📋 Orders │ 👤 │
└──────────────────────────────────────────────┘
```

#### Key UI Requirements:
1. **Summary card** at top: total stock count (sum of all quantities), number of unique products
2. **Search bar** to filter by product name or SKU
3. **Group products by category** (collapsible sections)
4. **Each item shows:** product name, SKU, quantity in PCS, last updated date
5. **Pull-to-refresh** to reload data
6. **Empty state:** "No stock received yet. Stock will appear here after your orders are dispatched." with a 📦 icon
7. Stock quantities should be formatted with thousands separators (e.g. `3,520`)

---

### Screen 9 (Optional): Stock Ledger / Transaction History

Shows the history of how stock was added/removed:

```typescript
// Fetch dispatches for this customer's orders
const { data: customerOrders } = await supabase
  .from('orders')
  .select('id, order_number')
  .eq('customer_id', customerId)

const orderIds = customerOrders?.map(o => o.id) || []

const { data: dispatches } = await supabase
  .from('order_dispatches')
  .select(`
    id, order_id, quantity, created_at, is_reversed,
    inventory_items ( sku, product_name )
  `)
  .in('order_id', orderIds)
  .order('created_at', { ascending: false })
  .limit(50)
```

Display as a timeline:
- ✅ `+500 PCS — Vinsa Eclair (Order #ORD-00123) — 23 Feb 2026`
- ❌ `-500 PCS — Vinsa Eclair (Reversed) — 24 Feb 2026`

---

## 📝 UPDATE EXISTING SCREENS

### Update: Order Detail Screen

When showing order details, add dispatch information:

```typescript
// Fetch dispatches for this specific order
const { data: dispatches } = await supabase
  .from('order_dispatches')
  .select('id, quantity, created_at, is_reversed, reversed_at')
  .eq('order_id', orderId)
  .order('created_at', { ascending: false })

// Display:
// - "Dispatched: 500 PCS on 23 Feb 2026"        (is_reversed = false)
// - "Reversed: 500 PCS on 24 Feb 2026"           (is_reversed = true)
```

Add a new section below the order items list:

```
┌─────────────────────────────────────────┐
│  🚚 Dispatch History                    │
│                                         │
│  ✅ 500 PCS dispatched — 23 Feb 2026   │
│  ✅ 300 PCS dispatched — 24 Feb 2026   │
│  ❌ 100 PCS reversed  — 25 Feb 2026   │
│                                         │
│  Total dispatched: 700 PCS              │
└─────────────────────────────────────────┘
```

---

### Update: Profile Screen

Add parent relationship display:

```typescript
// Fetch parent customer info (if parent_id exists)
const customer = authContext.customer

if (customer.parent_id) {
  const { data: parent } = await supabase
    .from('customers')
    .select('id, name, customer_level')
    .eq('id', customer.parent_id)
    .single()

  // Display on profile:
  // "Reports to: Sharma Enterprises (CF)"
}
```

Add this below the existing profile info:
```
┌─────────────────────────────────────────┐
│  📋 Account Details                     │
│                                         │
│  Name:     Patel Distributors           │
│  Level:    SS (Super Stockist)          │
│  Phone:    +91 98765 43210              │
│  Email:    patel@example.com            │
│  GSTIN:    27ABCDE1234F2Z5              │
│                                         │
│  🏢 Reports to: Sharma Enterprises (CF) │  ← NEW
│                                         │
│  📦 Current Stock: 12 products          │  ← NEW (tappable, goes to My Stock)
│                                         │
└─────────────────────────────────────────┘
```

---

## 🧭 NAVIGATION UPDATE

### Current Navigation
```
🏠 Home  |  🛒 Cart  |  📋 Orders  |  👤 Profile
```

### Updated Navigation
```
🏠 Home  |  📦 Stock  |  🛒 Cart  |  📋 Orders  |  👤 Profile
```

Add "Stock" / "My Stock" as the **second tab** in the bottom navigation. Use 📦 `Package` icon (from Lucide or your icon library).

---

## 🔄 AUTH CONTEXT UPDATES

During login flow, after fetching the customer record, also store parent info:

```typescript
// Existing login flow (unchanged):
// 1. supabase.auth.signInWithPassword({ email, password })
// 2. Fetch profile: SELECT * FROM profiles WHERE id = auth.uid()
// 3. Fetch customer: SELECT * FROM customers WHERE id = profile.customer_id

// UPDATE: Also fetch parent info if parent_id exists
const customerRecord = await fetchCustomer(profile.customer_id)

let parentInfo = null
if (customerRecord.parent_id) {
  const { data } = await supabase
    .from('customers')
    .select('id, name, customer_level')
    .eq('id', customerRecord.parent_id)
    .single()
  parentInfo = data
}

// Store in context/state:
const customerContext = {
  // Existing
  id: customerRecord.id,
  name: customerRecord.name,
  customer_level: customerRecord.customer_level,  // 'cf' | 'ss' | 'dbr' | 'retailer'
  phone: customerRecord.phone,
  email: customerRecord.email,
  gstin: customerRecord.gstin,

  // NEW — add these
  parent_id: customerRecord.parent_id,            // UUID or null
  parent_name: parentInfo?.name || null,           // "Sharma Enterprises"
  parent_level: parentInfo?.customer_level || null, // "cf"
}
```

---

## ✅ IMPLEMENTATION CHECKLIST

- [ ] **Add `customer_inventory` query** — fetch from `customer_inventory` where `customer_id` matches logged-in customer
- [ ] **Build "My Stock" screen** — category-grouped list with search, quantities in PCS
- [ ] **Add to bottom navigation** — "Stock" tab with Package icon
- [ ] **Update Order Detail** — show dispatch history section with dispatched quantities
- [ ] **Update Profile screen** — show parent relationship ("Reports to: ...")
- [ ] **Update Auth Context** — add `parent_id`, `parent_name`, `parent_level`
- [ ] **Empty states** — graceful handling when `customer_inventory` table has no rows for the customer
- [ ] **Error handling** — handle case where `customer_inventory` table doesn't exist (error code `42P01`)
- [ ] **Pull-to-refresh** on Stock screen
- [ ] **Format numbers** — use thousands separators for quantities (3,520 not 3520)
- [ ] Test with customer accounts that have dispatched orders

---

## ⚠️ IMPORTANT NOTES

1. **DO NOT let customers INSERT/UPDATE/DELETE** the `customer_inventory` table. It's read-only for customers. RLS blocks this automatically.
2. **Use the Supabase anon key** (NOT the service role key) — same as all other customer app queries.
3. The `customer_inventory` table won't have any data until orders are dispatched from the admin panel. Test by dispatching an order first.
4. The `quantity` field is always in **PCS (pieces)** — the base unit. Do NOT convert to cartons/jars for display in the stock screen. Just show PCS.
5. If a product has `quantity = 0` it means all stock has been used/transferred. Filter these out with `.gt('quantity', 0)`.
