# Phase 2 UI Flow: Product Catalog

## 1. Global Navigation & Layout
- **Header:** Logo (left), Navigation links (Products), Language Switcher (TH/EN) (right).
- **Footer:** Simple copyright and links.

## 2. Product Listing Page (`/products`)
**Purpose:** Show available coffee beans and accessories.

### Wireframe (ASCII)
```
[Header: Let It Beans Coffee]                      [EN | TH]
------------------------------------------------------------
                     OUR PRODUCTS
------------------------------------------------------------
[ Product Card ]      [ Product Card ]      [ Product Card ]
+------------+        +------------+        +------------+
|            |        |            |        |            |
|   Image    |        |   Image    |        |   Image    |
|            |        |            |        |            |
+------------+        +------------+        +------------+
| Name (TH/EN)|       | Name (TH/EN)|       | Name (TH/EN)|
| ฿ Price    |        | ฿ Price    |        | ฿ Price    |
| - 1 + [Add]|        | - 1 + [Add]|        | - 1 + [Add]|
+------------+        +------------+        +------------+
------------------------------------------------------------
[Footer]
```

### Components Required
- `Header`: Shared navigation component (Minimalist styling).
- `ProductCard`: Reusable card component (Rounded Image, Title, Price, Quantity Selector `[-] 1 [+]`, `Add to Cart` Button). Uses minimal tailwind borders.
- `ProductGrid`: Responsive CSS grid (1 col mobile, 3 cols desktop, high gap for whitespace).

---

## 3. Product Detail Page (`/products/[id]`)
**Purpose:** Detailed view of a specific product with description.

### Wireframe (ASCII)
```
[Header: Let It Beans Coffee]                      [EN | TH]
------------------------------------------------------------
< Back to Products

+-----------------------+  +-------------------------------+
|                       |  | [Name: e.g. Brazil Santos]    |
|                       |  |                               |
|       Product         |  | ฿ Price                       |
|        Image          |  |                               |
|       (Rounded)       |  | [Description text...]         |
|                       |  |                               |
|                       |  | [250g]  [500g]  [1kg]         |
|                       |  |                               |
|                       |  | [- 1 +] [ Add to Cart ]       |
+-----------------------+  +-------------------------------+
------------------------------------------------------------
[Footer]
```

### Components Required
- `ProductImageGallery`: Left side rounded image container.
- `ProductInfo`: Right side text, clean typography.
- `WeightSelector`: Button group for [250g, 500g, 1kg].
- `QuantitySelector`: Inline control for item count `[-] 1 [+]`.
- `AddToCartButton`: Flat minimalist button (logic in Phase 4).

## 4. Accessibility & i18n
- **Colors:** Use Tailwind defaults, ensure high contrast ratio for text on white/gray backgrounds.
- **i18n:** All static labels (`Our Products`, `View Details`, `Back to Products`, `Add to Cart`) will be managed in `next-intl` JSON files (`en.json`, `th.json`).
- **Dynamic Content:** Mock data will include `name_en`, `name_th`, `description_en`, `description_th`. The component will pick the correct one based on current locale.
- **Image alt tags:** Must use localized product names.
