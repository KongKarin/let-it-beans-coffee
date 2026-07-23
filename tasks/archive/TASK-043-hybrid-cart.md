# TASK-043: Hybrid Cart (localStorage to DB Sync)

**Phase:** 7.6  
**Assignee:** Full Stack Engineer Agent  
**Status:** Todo  

## Context
Allow users to add coffee products to their shopping cart without logging in first. Cart items are saved in `localStorage` for guests. Upon logging in, the `localStorage` cart is synced to the database using Strategy B (localStorage overwrites DB cart).

## Requirements

### Architect
- [ ] Review & sign off on `POST /api/cart/sync` design and Strategy B merge logic.

### Designer
- [ ] Update "Add to Cart" button on Product Card / Detail to work without requiring login (show success toast).
- [ ] Add "Login to checkout" banner on `/cart` page when not logged in.
- [ ] Update Navbar cart badge to show `localStorage` count for guests.

### Engineer
- [ ] Add `persist` middleware to `cartStore.ts` for guest mode.
- [ ] Implement `POST /api/cart/sync` endpoint (overwrite DB cart with localStorage items).
- [ ] Wire login success flow to trigger cart sync and clear `localStorage`.

### QA
- [ ] Test guest cart operations (add/remove/update quantity).
- [ ] Test cart sync on login (guest items overwrite DB cart).
- [ ] Test edge cases (out-of-stock items dropped during sync).

## Related Docs
- `docs/prd/phase-7.6.md`
- `src/store/cartStore.ts`
- `src/app/api/cart/route.ts`
