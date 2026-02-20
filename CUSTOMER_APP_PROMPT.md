# 📋 Customer-Facing Ordering App — Complete Development Prompt

> **Give this entire document to the developer building the customer app.**

---

## 🎯 Project Summary

Build a **mobile-first customer ordering app** (React Native or Next.js PWA) where each customer logs in with their **email + password** and sees **products priced according to their customer level** (CF, SS, DBR, or Retailer). Customers can browse products, see their level-specific prices, place orders, and track order history.

**Backend:** Supabase (PostgreSQL + Auth + RLS)  
**Admin Panel (already built):** Next.js 14 app at `frontend/` — manages orders, invoices, customers, inventory, reports  
**This App (to build):** Customer-facing ordering app — separate from admin panel

---

## 🔐 AUTHENTICATION FLOW

### How Customer Accounts Are Created
Customer accounts are created **by the superadmin** in the admin panel (NOT by customers self-registering):

1. Superadmin calls `POST /api/admin/create-customer-user` with email, password, name, phone, customer_level, etc.
2. This creates:
   - A **Supabase Auth** user (email + password, email auto-confirmed)
   - A **`customers`** table row (with `auth_user_id` linking to the auth user)
   - A **`profiles`** table row (with `role = 'customer'`, `customer_id` linking to the customers row)

### Customer Login Flow
```
1. Customer opens the app → Login screen
2. Customer enters email + password
3. App calls: supabase.auth.signInWithPassword({ email, password })
4. On success → get session with access_token
5. Fetch profile: SELECT * FROM profiles WHERE id = <auth_user_id>
6. Verify profile.role === 'customer' (block if role is admin/superadmin)
7. Verify profile.status === 'active'
8. Get customer details: SELECT * FROM customers WHERE id = <profile.customer_id>
9. Extract customer_level from customers row → this determines pricing
10. Redirect to home/product catalog
```

### Key Auth Tables

#### `profiles` table
```sql
id              UUID (PK, matches auth.users.id)
full_name       TEXT
role            ENUM ('superadmin', 'finance_admin', 'operations_admin', 'mis_admin', 'readonly_admin', 'customer')
status          TEXT ('active' | 'inactive')
must_set_password BOOLEAN (default true)
customer_id     UUID (FK → customers.id) -- ONLY for role='customer'
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

#### `customers` table
```sql
id                    UUID (PK)
name                  TEXT (NOT NULL)
phone                 TEXT
address               TEXT
status                TEXT ('active' | 'inactive')
customer_level        TEXT ('cf' | 'ss' | 'dbr' | 'retailer')  ← CRITICAL FOR PRICING
default_price_list_id UUID (FK → price_lists.id)
gstin                 TEXT (validated format: 27ABCDE1234F2Z5)
email                 TEXT
auth_user_id          UUID (FK → auth.users.id)  ← links to Supabase Auth
created_at            TIMESTAMP
updated_at            TIMESTAMP
```

**Customer Level Meanings:**
| Level | Code | Full Name | Description |
|-------|------|-----------|-------------|
| CF | `cf` | Carrying & Forwarding Agent | Highest volume, lowest price |
| SS | `ss` | Super Stockist | High volume |
| DBR | `dbr` | Distributor | Medium volume |
| Retailer | `retailer` | Retailer | Lowest volume, highest price |

**Price hierarchy:** CF < SS < DBR < Retailer (CF gets the cheapest price)

---

## 📦 PRODUCT CATALOG — Tables & Queries

### Core Product Tables

#### `products` table
```sql
id            UUID (PK)
category_id   UUID (FK → product_categories.id)
sku           TEXT (UNIQUE, NOT NULL) — e.g. "VINSA-ECLAIR-CHOC"
product_name  TEXT (NOT NULL) — e.g. "Vinsa Chocolate Eclair"
mrp           NUMERIC — Maximum Retail Price (fallback price)
gst_percent   NUMERIC (0–100) — GST rate, e.g. 5, 12, 18
base_uom_id   UUID (FK → uoms.id) — base unit (usually PCS)
is_active     BOOLEAN (default true)
hsn_sac       TEXT — HSN/SAC code for GST
created_at    TIMESTAMP
updated_at    TIMESTAMP
```

#### `product_categories` table
```sql
id          UUID (PK)
name        TEXT (NOT NULL) — e.g. "Confectionery", "Battery", "Hair Dye"
is_active   BOOLEAN
created_at  TIMESTAMP
```

**Category examples in this system:**  
- Confectionery (candies, eclairs, toffees)
- Battery (Magic Cell AA, AAA)
- Hair Dye (25ml packets)
- VINSA Sheets

### Query: Fetch All Products for Catalog
```sql
SELECT 
    p.id,
    p.sku,
    p.product_name,
    p.mrp,
    p.gst_percent,
    p.hsn_sac,
    pc.name AS category_name,
    u.code AS base_uom
FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
LEFT JOIN uoms u ON p.base_uom_id = u.id
WHERE p.is_active = true
ORDER BY pc.name, p.product_name;
```

---

## 💰 PRICING SYSTEM — The Most Critical Part

### Pricing Architecture (3-layer system)

```
price_lists (top level — which price list to use)
    └── price_list_items (one per product per price list — has base_price)
            └── price_list_item_levels (one per customer level — has landed_price)
```

### Pricing Tables

#### `price_lists` table
```sql
id             UUID (PK)
name           TEXT — e.g. "Confectionery Price List – 8% Margin", "Universal Price List - 8%"
effective_from DATE
effective_to   DATE (nullable)
is_active      BOOLEAN
created_at     TIMESTAMP
```

**Active Price Lists (after cleanup):**
| Name | Purpose |
|------|---------|
| Confectionery Price List – 8% Margin | For confectionery products |
| Universal Price List - 8% | For all universal products (batteries, etc.) |
| VINSA Sheets Price List – 8% Margin | For VINSA sheet products |
| (possibly others per category) | Category-specific lists |

#### `price_list_items` table
```sql
id            UUID (PK)
price_list_id UUID (FK → price_lists.id)  ← which price list
product_id    UUID (FK → products.id)     ← which product
price_uom_id  UUID (FK → uoms.id)         ← price is PER this UOM (e.g. per JAR, per CARTON)
base_price    NUMERIC                      ← base/fallback price
gst_amount    NUMERIC
created_at    TIMESTAMP
```

#### `price_list_item_levels` table ⭐ (THIS IS THE KEY TABLE)
```sql
id                  UUID (PK)
price_list_item_id  UUID (FK → price_list_items.id)
customer_level      TEXT ('cf', 'ss', 'dbr', 'retailer')  ← matches customer.customer_level
landed_price        NUMERIC (NOT NULL, >= 0)               ← THE ACTUAL PRICE TO SHOW
margin_percent      NUMERIC (0–100)                        ← margin info
created_at          TIMESTAMP
```

### 🔥 THE PRICING QUERY (Most Important Query)

**To get the correct price for a logged-in customer:**

```sql
-- Input: logged-in customer's customer_level (e.g. 'cf', 'ss', 'dbr', 'retailer')

SELECT 
    p.id AS product_id,
    p.sku,
    p.product_name,
    p.mrp,
    p.gst_percent,
    pc.name AS category_name,
    u.code AS price_uom,       -- Price is PER this unit (e.g. JAR, CARTON)
    plil.landed_price,          -- ⭐ THE PRICE TO DISPLAY
    plil.margin_percent,
    pli.base_price              -- Fallback if level price missing
FROM products p
LEFT JOIN product_categories pc ON p.category_id = pc.id
JOIN price_list_items pli ON pli.product_id = p.id
JOIN price_lists pl ON pli.price_list_id = pl.id
LEFT JOIN uoms u ON pli.price_uom_id = u.id
LEFT JOIN price_list_item_levels plil 
    ON plil.price_list_item_id = pli.id
    AND LOWER(plil.customer_level) = LOWER(:customer_level)  -- ← 'cf', 'ss', 'dbr', 'retailer'
WHERE p.is_active = true
  AND pl.is_active = true
ORDER BY pc.name, p.product_name;
```

### Price Resolution Logic (in order):
```
1. Use plil.landed_price (from price_list_item_levels for the customer's level)
2. If not found → use pli.base_price (from price_list_items)
3. If not found → calculate from MRP: mrp × 0.92 (8% discount from MRP)
4. If MRP also null → price = 0 (show "Price not available")
```

### Supabase Client-Side Query Example:
```typescript
// After login, you have: customer.customer_level (e.g. 'cf')

const { data: products, error } = await supabase
  .from('products')
  .select(`
    id, sku, product_name, mrp, gst_percent, hsn_sac, is_active,
    product_categories!inner ( name ),
    price_list_items!inner (
      id, base_price, price_uom_id,
      price_lists!inner ( id, name, is_active ),
      uoms ( code ),
      price_list_item_levels (
        customer_level, landed_price, margin_percent
      )
    )
  `)
  .eq('is_active', true)
  .eq('price_list_items.price_lists.is_active', true);

// Then in JavaScript, filter prices for the customer's level:
products.forEach(product => {
  const priceItem = product.price_list_items?.[0];
  const levelPrice = priceItem?.price_list_item_levels?.find(
    l => l.customer_level === customer.customer_level
  );
  
  const displayPrice = levelPrice?.landed_price 
    || priceItem?.base_price 
    || (product.mrp ? product.mrp * 0.92 : 0);
  
  const priceUOM = priceItem?.uoms?.code || 'CARTON';
});
```

---

## 📐 UOM (Unit of Measure) SYSTEM

### `uoms` table
```sql
id         UUID (PK)
code       TEXT (UNIQUE) — 'CARTON', 'BOX', 'JAR', 'SHEET', 'PCS'
name       TEXT — 'Carton', 'Box', 'Jar', 'Sheet', 'Pieces'
```

### `product_uom_conversions` table
```sql
id                UUID (PK)
product_id        UUID (FK → products.id)
from_uom_id       UUID (FK → uoms.id)
to_uom_id         UUID (FK → uoms.id)
multiplier        NUMERIC (> 0) — e.g. 16
conversion_factor NUMERIC(12,4) — same as multiplier, either column can be used
```

### UOM Conversion Hierarchies (Product-Specific)

**🍬 Confectionery Products (Candies, Eclairs, Toffees):**
```
CARTON → JAR:  1 Carton = 16 Jars
JAR → PCS:     1 Jar = 220 Pieces

So: 1 CARTON = 16 × 220 = 3,520 PCS
```

**🔋 Battery Products (Magic Cell AA, AAA):**
```
CARTON → BOX:   1 Carton = 10 Boxes
BOX → SHEET:    1 Box = 10 Sheets
SHEET → PCS:    1 Sheet = 10 Pieces

So: 1 CARTON = 10 × 10 × 10 = 1,000 PCS
```

**💇 Hair Dye Products (25ml packets):**
```
CARTON → BOX:  1 Carton = 40 Boxes
BOX → PCS:     1 Box = 12 Pieces

So: 1 CARTON = 40 × 12 = 480 PCS
```

### How UOM Affects Pricing

**The price in `price_list_item_levels.landed_price` is PER the UOM specified in `price_list_items.price_uom_id`.**

Example:
- Price for "Vinsa Chocolate Eclair" = ₹50 per JAR
- 1 JAR = 220 PCS
- 1 CARTON = 16 JARs = 3,520 PCS
- If customer orders 2 CARTONs: Total = 2 × 16 × ₹50 = ₹1,600

### UOM Calculation Logic for Order Display:
```
Price displayed = landed_price (this is already per price_uom)

If customer orders in CARTON but price is per JAR:
  carton_price = landed_price × jar_per_carton
  
If customer orders in CARTON but price is per PCS:
  carton_price = landed_price × pcs_per_carton  (chained conversion)
```

### Query: Get UOM Conversions for a Product
```sql
SELECT 
    puc.conversion_factor,
    fu.code AS from_uom,
    tu.code AS to_uom
FROM product_uom_conversions puc
JOIN uoms fu ON puc.from_uom_id = fu.id
JOIN uoms tu ON puc.to_uom_id = tu.id
WHERE puc.product_id = :product_id
ORDER BY fu.code;
```

### Chained Conversion Algorithm (to compute any UOM → PCS):
```typescript
// Build conversion graph, then BFS from target UOM to PCS
// Example result for confectionery:
// { CARTON: 3520, JAR: 220, PCS: 1 }

function getConversionToPcs(conversions: Conversion[], fromUom: string): number {
  // Build graph: from_uom → { to_uom, factor }
  const graph = new Map<string, Map<string, number>>();
  
  conversions.forEach(conv => {
    if (!graph.has(conv.from_uom)) graph.set(conv.from_uom, new Map());
    graph.get(conv.from_uom)!.set(conv.to_uom, conv.conversion_factor);
  });
  
  // BFS from fromUom to PCS
  const queue = [{ uom: fromUom, factor: 1 }];
  const visited = new Set<string>();
  
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current.uom)) continue;
    visited.add(current.uom);
    
    if (current.uom === 'PCS') return current.factor;
    
    const neighbors = graph.get(current.uom);
    if (neighbors) {
      neighbors.forEach((factor, nextUom) => {
        queue.push({ uom: nextUom, factor: current.factor * factor });
      });
    }
  }
  
  return 1; // fallback
}
```

---

## 🛒 ORDER PLACEMENT FLOW

### When Customer Places an Order:

```
1. Customer selects product + quantity + UOM (e.g. 5 CARTONs)
2. App shows: price per unit (landed_price), total price
3. Customer confirms → Create order

API calls needed:
a) Create order row in 'orders' table
b) For each item, call the RPC function add_order_item_priced_v2()
```

### Orders Table
```sql
id                      UUID (PK)
order_number            TEXT (auto-generated, e.g. "ORD-00123")
customer_name           TEXT (NOT NULL)
customer_id             UUID (FK → customers.id)
price_list_id           UUID (FK → price_lists.id)
customer_level_snapshot TEXT — snapshot of customer level at order time
created_by              UUID (FK → auth.users.id)
status                  ENUM ('draft', 'confirmed', 'processing', 'dispatched', 'completed', 'cancelled')
total_amount            NUMERIC(12,2)
paid_amount             NUMERIC(12,2)
payment_status          TEXT ('unpaid', 'partial', 'paid')
dispatch_status         TEXT ('not_dispatched', 'partial', 'dispatched')
invoice_status          TEXT ('not_invoiced', ...)
created_at              TIMESTAMP
updated_at              TIMESTAMP
```

### Order Items Table
```sql
id                      UUID (PK)
order_id                UUID (FK → orders.id)
inventory_item_id       UUID (FK → inventory_items.id)
quantity                INTEGER (> 0) — quantity in order_uom
unit_price              NUMERIC(12,2) — price per unit
total_price             NUMERIC(12,2) — GENERATED: quantity × unit_price
order_uom_id            UUID (FK → uoms.id) — the UOM customer ordered in
jar_per_carton_snapshot NUMERIC — pack size snapshot
base_quantity           NUMERIC — quantity converted to base UOM (PCS)
pcs_per_jar_snapshot    NUMERIC
created_at              TIMESTAMP
```

### RPC Function: `add_order_item_priced_v2`

The database has an RPC function that handles all the pricing logic server-side:

```sql
-- Call from Supabase client:
const { data, error } = await supabase.rpc('add_order_item_priced_v2', {
  p_order_id: orderId,           // UUID of the order
  p_product_sku: 'VINSA-ECLAIR', // product SKU
  p_order_uom_code: 'CARTON',   // UOM customer is ordering in
  p_order_qty: 5                  // quantity
});
```

**This function automatically:**
1. Looks up the order → gets customer → gets customer_level
2. Finds the correct price from `price_list_item_levels` using the customer's level
3. Falls back to `base_price` or MRP × 0.92 if level price not found
4. Gets the pack size from `product_uom_conversions`
5. Inserts the order_item with correct pricing
6. Updates the order total

---

## 📱 APP SCREENS TO BUILD

### 1. Login Screen
- Email + password fields
- Call `supabase.auth.signInWithPassword()`
- Verify `profile.role === 'customer'` and `profile.status === 'active'`
- Store `customer.customer_level` in app state/context

### 2. Product Catalog (Home)
- Show all products grouped by category
- For each product, show:
  - Product name
  - Category
  - Price (landed_price for their customer_level)
  - Price UOM (e.g. "₹50 / JAR")
  - Pack info (e.g. "16 Jars per Carton")
- Search/filter by name, category
- **IMPORTANT:** Only show `landed_price` for the logged-in customer's level

### 3. Product Detail Screen
- Full product info (name, SKU, category, HSN, GST%)
- Price breakdown:
  - Price per JAR/CARTON (based on price_uom)
  - Carton price calculated: `jar_price × jars_per_carton`
  - MRP for reference
- UOM selector (CARTON, JAR, PCS — based on available conversions)
- Quantity input
- "Add to Cart" button

### 4. Cart Screen
- List of items with quantities and prices
- Each item shows: product name, qty, UOM, unit price, line total
- Cart total
- "Place Order" button

### 5. Order History
- List of past orders with:
  - Order number
  - Date
  - Total amount
  - Status (draft, confirmed, processing, dispatched, completed)
  - Payment status (unpaid, partial, paid)
  - Dispatch status

### 6. Order Detail
- Order info + list of items
- Status timeline
- Payment info

### 7. Profile Screen
- Customer name, email, phone, address
- Customer level (display only)
- GSTIN
- Logout button

---

## 🔒 ROW LEVEL SECURITY (RLS) — CRITICAL

The database uses Supabase RLS. For the customer app, you need these policies:

```sql
-- Customers can only read their own profile
CREATE POLICY "Customers can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Customers can only read their own customer record
CREATE POLICY "Customers can view own customer" ON customers
  FOR SELECT USING (auth_user_id = auth.uid());

-- All authenticated users can read products
CREATE POLICY "Authenticated users can read products" ON products
  FOR SELECT USING (auth.role() = 'authenticated');

-- All authenticated users can read price lists and pricing
CREATE POLICY "Authenticated users can read price lists" ON price_lists
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read price list items" ON price_list_items
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read price levels" ON price_list_item_levels
  FOR SELECT USING (auth.role() = 'authenticated');

-- Customers can read product categories
CREATE POLICY "Authenticated users can read categories" ON product_categories
  FOR SELECT USING (auth.role() = 'authenticated');

-- Customers can read UOMs
CREATE POLICY "Authenticated users can read uoms" ON uoms
  FOR SELECT USING (auth.role() = 'authenticated');

-- Customers can read UOM conversions
CREATE POLICY "Authenticated users can read conversions" ON product_uom_conversions
  FOR SELECT USING (auth.role() = 'authenticated');

-- Customers can create their own orders
CREATE POLICY "Customers can create own orders" ON orders
  FOR INSERT WITH CHECK (created_by = auth.uid());

-- Customers can only view their own orders
CREATE POLICY "Customers can view own orders" ON orders
  FOR SELECT USING (created_by = auth.uid());

-- Customers can view items of their own orders
CREATE POLICY "Customers can view own order items" ON order_items
  FOR SELECT USING (
    order_id IN (SELECT id FROM orders WHERE created_by = auth.uid())
  );
```

**⚠️ IMPORTANT: Check with the admin if these RLS policies exist. If not, they need to be created in Supabase SQL Editor before the customer app can work.**

---

## 🧮 COMPLETE PRICE CALCULATION EXAMPLES

### Example 1: Confectionery — CF Customer Orders 3 Cartons of Vinsa Eclair

```
Product: Vinsa Chocolate Eclair
Customer Level: CF
Price UOM: JAR
Landed Price (CF): ₹45 per JAR
Pack: 1 CARTON = 16 JARs

Display to customer:
  - Price per JAR: ₹45.00
  - Price per CARTON: ₹45.00 × 16 = ₹720.00
  
Order: 3 CARTONs
  - Total: 3 × ₹720 = ₹2,160.00
  - GST (5%): ₹108.00
  - Grand Total: ₹2,268.00
```

### Example 2: Battery — SS Customer Orders 10 Cartons of Magic Cell AA

```
Product: Magic Cell AA Battery
Customer Level: SS
Price UOM: PCS (or SHEET)
Landed Price (SS): ₹8 per PCS
Pack: 1 CARTON = 10 BOX × 10 SHEET × 10 PCS = 1,000 PCS

Display to customer:
  - Price per PCS: ₹8.00
  - Price per CARTON: ₹8.00 × 1,000 = ₹8,000.00
  
Order: 10 CARTONs
  - Total: 10 × ₹8,000 = ₹80,000.00
  - GST (18%): ₹14,400.00
  - Grand Total: ₹94,400.00
```

### Example 3: Retailer vs CF Pricing Difference

```
Product: Vinsa Mango Toffee
Retailer Price: ₹55 per JAR
CF Price: ₹42 per JAR
SS Price: ₹45 per JAR
DBR Price: ₹48 per JAR

When a RETAILER logs in: sees ₹55/JAR
When a CF logs in: sees ₹42/JAR
Each customer ONLY sees THEIR price, never other levels!
```

---

## 🏗 TECH STACK RECOMMENDATIONS

### Option A: React Native (Mobile App)
- React Native + Expo
- `@supabase/supabase-js` for auth + database
- React Navigation for routing
- AsyncStorage for session persistence

### Option B: Next.js PWA (Web App, works on mobile)
- Next.js 14 (App Router)
- `@supabase/supabase-js` v2
- Installable as PWA on phones
- Same Supabase project as admin panel

### Supabase Configuration
```env
NEXT_PUBLIC_SUPABASE_URL=<YOUR_SUPABASE_URL>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR_SUPABASE_ANON_KEY>
```

**⚠️ DO NOT use the service role key in the customer app! Only use the anon key. The service role key is only for the admin panel's server-side API routes.**

---

## 📊 ENTITY RELATIONSHIP SUMMARY

```
auth.users (Supabase Auth)
  ├── profiles (1:1, profiles.id = auth.users.id)
  │     └── customer_id → customers.id
  └── customers.auth_user_id → auth.users.id

customers
  ├── customer_level → determines pricing tier
  ├── default_price_list_id → price_lists.id
  └── orders (1:many via customer_id)

products
  ├── category_id → product_categories.id
  ├── base_uom_id → uoms.id
  ├── product_uom_conversions (1:many)
  │     ├── from_uom_id → uoms.id
  │     └── to_uom_id → uoms.id
  └── price_list_items (1:many)
        ├── price_list_id → price_lists.id
        ├── price_uom_id → uoms.id
        └── price_list_item_levels (1:many)
              └── customer_level → 'cf' | 'ss' | 'dbr' | 'retailer'

orders
  ├── customer_id → customers.id
  ├── price_list_id → price_lists.id
  ├── created_by → auth.users.id
  └── order_items (1:many)
        ├── inventory_item_id → inventory_items.id
        └── order_uom_id → uoms.id
```

---

## ✅ CHECKLIST FOR THE DEVELOPER

- [ ] Set up Supabase client with anon key (NOT service role key)
- [ ] Implement login with `supabase.auth.signInWithPassword()`
- [ ] After login, fetch profile → verify role='customer', get customer_id
- [ ] Fetch customer record → get `customer_level`
- [ ] Store customer_level in React context / state management
- [ ] Fetch products with category info
- [ ] Fetch prices using the pricing query (filter by customer_level)
- [ ] Handle price fallbacks (landed_price → base_price → MRP × 0.92)
- [ ] Fetch UOM conversions per product
- [ ] Calculate carton/box prices from unit prices using conversions
- [ ] Build product catalog with category grouping
- [ ] Implement cart functionality (local state)
- [ ] Create orders using supabase insert or RPC `add_order_item_priced_v2`
- [ ] Build order history (filtered by `created_by = auth.uid()`)
- [ ] Implement logout
- [ ] Verify RLS policies exist for all tables the customer app reads
- [ ] Test with different customer levels (CF, SS, DBR, Retailer)
- [ ] Ensure customer CANNOT see prices of other levels
- [ ] Ensure customer CANNOT access admin panel routes
