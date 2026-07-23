# Phase 7 UI Flow: Admin Order Management

## 1. User Flows

### Flow 1: Admin checking pending orders
1. Admin logs in and navigates to `/admin/orders`.
2. System displays a table/list of orders filtered by status `pending_verification`, sorted oldest-first.
3. Admin clicks on an order row to view its details.

### Flow 2: Admin verifying a payment slip
1. Admin is on `/admin/orders/[id]`.
2. Admin sees the order summary (Total Amount, Date, Customer Name).
3. Admin sees the uploaded payment slip image on the same screen.
4. Admin clicks either "Confirm Payment" or "Reject Payment" button.
5. A confirmation modal or toast appears indicating success, and the order status is updated. The admin is redirected back to `/admin/orders` or the detail page updates its status.

### Flow 3: Admin viewing status history
1. Admin is on `/admin/orders/[id]`.
2. Below the order summary, there is a timeline or list showing the history of status changes.

---

## 2. Structured Component List & Wireframes

### Screen 1: Admin Order List (`/admin/orders`)
**Layout:**
- Admin Navigation Bar (Home | Orders | Products | Logout)
- Page Title: Orders (pending verification)
- Table / List Component:
  - Columns: Order ID, Date, Customer, Total, Status, Action
  - Rows: Data sorted oldest to newest.
  - Action column has a "View" button for each row.

**ASCII Wireframe:**
```text
+-------------------------------------------------------------+
| Let It Beans Admin                  [Orders] [Products]     |
+-------------------------------------------------------------+
|                                                             |
|  ## Orders Awaiting Verification                            |
|                                                             |
|  [ ID ] | [ Date ]     | [ Customer ] | [ Total ]| [Action] |
|  ---------------------------------------------------------- |
|  #1024  | 2026-07-10   | Alice Smith  | ฿450.00  | [View]   |
|  #1025  | 2026-07-11   | Bob Jones    | ฿120.00  | [View]   |
|                                                             |
+-------------------------------------------------------------+
```

### Screen 2: Admin Order Detail (`/admin/orders/[id]`)
**Layout:**
- Admin Navigation Bar
- Back button to `< Orders`
- Main Content (2-column layout on desktop, stacked on mobile):
  - **Left Column: Order Details & History**
    - Order ID & Current Status Badge
    - Customer Info
    - Items List & Total Amount
    - Status History Timeline
  - **Right Column: Payment Verification**
    - Slip Image (clickable to enlarge)
    - Action Buttons: [Confirm Payment] (Primary/Green) and [Reject Payment] (Danger/Red)

**ASCII Wireframe:**
```text
+-------------------------------------------------------------+
| Let It Beans Admin                  [Orders] [Products]     |
+-------------------------------------------------------------+
|  < Back to Orders                                           |
|                                                             |
|  ## Order #1024                                             |
|  Status: [Pending Verification]                             |
|                                                             |
|  +---------------------------+ +-------------------------+  |
|  | Order Summary             | | Payment Slip            |  |
|  | - 2x Espresso (฿200)      | | +---------------------+ |  |
|  | - 1x Latte (฿120)         | | |                     | |  |
|  |                           | | |     [IMAGE]         | |  |
|  | Total: ฿320.00            | | |                     | |  |
|  |                           | | +---------------------+ |  |
|  | Status History:           | |                         |  |
|  | - 10:00: Placed           | | [ CONFIRM ] [ REJECT ]  |  |
|  | - 10:05: Slip Uploaded    | |                         |  |
|  +---------------------------+ +-------------------------+  |
+-------------------------------------------------------------+
```

---

## 3. Accessibility Pass
- **Contrast**: Ensure buttons (Confirm/Reject) and badges have WCAG AA compliant contrast ratios against backgrounds.
- **Labels**: Image of the payment slip must have an `alt` text like "Payment slip for order #1024". Buttons must have clear text labels.
- **Error/Success States**: After clicking Confirm or Reject, show a visible toast notification (e.g., "Order #1024 confirmed successfully") for screen readers and visual confirmation.

---

## 4. Bilingual Copy (TH / EN)

**Screen 1: Order List**
- Title: Orders Awaiting Verification / คำสั่งซื้อที่รอการตรวจสอบ
- Table Headers: 
  - Order ID / รหัสคำสั่งซื้อ
  - Date / วันที่
  - Customer / ลูกค้า
  - Total / ยอดรวม
  - Action / การกระทำ
- Button: View / ดูรายละเอียด

**Screen 2: Order Detail**
- Title: Order / คำสั่งซื้อ
- Status: Pending Verification / รอการตรวจสอบ
- Sections: Order Summary / สรุปคำสั่งซื้อ, Payment Slip / สลิปโอนเงิน, Status History / ประวัติสถานะ
- Buttons: 
  - Confirm Payment / ยืนยันการชำระเงิน
  - Reject Payment / ปฏิเสธการชำระเงิน
- Back Link: Back to Orders / กลับไปหน้ารายการคำสั่งซื้อ
