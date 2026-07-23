# TASK-031: Checkout Enhancements

**Phase:** 7.2  
**Agent:** Full Stack Engineer  
**Status:** todo  
**PRD ref:** docs/prd/phase-7.2.md §2  
**ADR ref:** ADR-0010 §1 (address snapshot)

## What to build
- Add schema columns to Order: street, city, state, country, zip, phone.
- Update checkout page to include DeliveryForm + CartRecap with product thumbnails.
- On submit, include address fields in POST body to `/api/checkout`.
- Update `/api/checkout` route to write address fields to Order record (snapshot).

## Done when
- Checkout form shows delivery fields and product thumbnails.
- Order in DB contains address snapshot after successful checkout.
