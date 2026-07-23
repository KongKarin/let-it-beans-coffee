# TASK-034: Admin CRM Dashboard

**Phase:** 7.2  
**Agent:** Full Stack Engineer  
**Status:** todo  
**PRD ref:** docs/prd/phase-7.2.md §5  
**ADR ref:** ADR-0010 §3 (admin authorization)

## What to build
- Create `/api/admin/customers` GET endpoint (admin role check).
- Create `src/app/[locale]/admin/customers/page.tsx` with CustomerTable.
- Create `src/app/[locale]/admin/customers/[id]/page.tsx` with CustomerDetailCard + AdminOrderList.

## Done when
- Admin can view customer list and drill into individual profiles and order histories.
- Non-admin requests to `/api/admin/customers` return 401.
