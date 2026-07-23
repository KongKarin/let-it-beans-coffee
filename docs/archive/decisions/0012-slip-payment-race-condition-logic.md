# ADR 0012: Slip Payment (PromptPay) Race Condition Handling

## Context
During the checkout flow (`/checkout`), users scan a PromptPay QR code, transfer money via their mobile banking app, and upload a slip as proof of payment before clicking "Submit Order".

A Red Team security audit identified a race condition: if User A and User B attempt to purchase the exact same final item in stock, the first to submit will successfully claim the item, while the second will experience a database out-of-stock error (Prisma `$transaction` failure).

Initially, we implemented a "Cloudinary Cleanup" feature to automatically delete the uploaded slip from cloud storage if the transaction failed, and blocked the order creation to strictly prevent negative inventory.

However, a critical business logic flaw was identified with this approach: **In a PromptPay flow, the user has already transferred their money by the time they upload the slip.** If the system rejects the order and deletes the slip due to a race condition, the Admin loses the crucial evidence of payment, and the customer's money is stranded without a corresponding order record in the system.

## Decision
We chose to **allow orders to be created and inventory to drop below zero (oversell) during the final Checkout submission.** 

*(Update: 2026-07-21) — SUPERSEDED*
**The above decision has been completely reversed.** We have implemented the **Atomic Stock Reservation (Reserve-on-Checkout)** system. 
- Stock is now atomically deducted and placed into a `reserved` state using a database-level lock (`UPDATE ... WHERE inventory >= qty`) at the moment of checkout, preventing any negative inventory.
- A CRON job sweeps orders older than 1 hour and releases the reserved stock back to available inventory.
- This protects both the business from overselling and the customer from paying for an out-of-stock item.

1.  We maintain strict inventory validation at the `/api/cart/validate` endpoint (which triggers before the user enters the `/checkout` page). This acts as our primary guardrail.
2.  We **removed** the pre-flight inventory check and the `< 0` inventory block from the final `/api/checkout` submission transaction.
3.  We **removed** the Cloudinary cleanup feature so slips are permanently retained upon upload.

## Consequences
*   If a race condition occurs, the inventory in the database will drop to negative numbers.
*   The order will be successfully created in the system with a `pending_verification` status and the slip will be saved to Cloudinary.
*   The Admin will see the oversold order in the Dashboard, verify the slip, and manually handle the edge case (e.g., issue a refund or contact the customer to arrange a backorder). This honors the customer's actual payment rather than discarding their data.
