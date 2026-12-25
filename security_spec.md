# Security Specification — Baboonj Storefront & Owner Dashboard

## 1. Data Invariants
1. **Catalog Integrity**: Only verified store administrators may create, edit, hide, or delete documents in `/products/{productId}`. Unauthenticated shoppers can read active catalog items.
2. **Image URL Safety**: Every product image URL must strictly match `^(/assets/[a-zA-Z0-9_./-]+|https://.+)$` — blocking `javascript:`, `data:`, and insecure `http:` schemes.
3. **Storefront Settings Protection**: Only verified admins may update `/storeConfig/main` (announcement banner, phone, WhatsApp, address, delivery threshold). Shoppers can only `get` `/storeConfig/main` (no collection `list`).
4. **Customer PII Isolation**: Documents in `/orders/{orderId}` store customer name, phone, and Baghdad address. Customers may `create` a strictly validated order whose initial `status` is forced to `'new'` and whose `createdAt`/`updatedAt` equal `request.time`. Only verified admins may `get`, `list`, `update`, or `delete` orders.
5. **Privilege Escalation Prevention**: `/admins/{adminUid}` is writable only by an already-verified admin (`mustafahr89@gmail.com` with `email_verified == true` or existing `/admins/{request.auth.uid}` entry). Clients cannot self-assign admin status.
6. **Strict Schema Enforcement**: Every write checks `isValidId(id)`, `hasAll` + `hasOnly` on `create`, `affectedKeys().hasOnly(...)` on `update`, immutable `createdAt`, bounded arrays (`size() <= MAX` + element type guard), and server `request.time` timestamps.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)
1. Unauthenticated `create` on `/products/p1` — rejected (admin only).
2. Signed-in non-admin `update` on `/products/p1` — rejected (admin only).
3. Admin `create` on `/products/p1` with `image: "javascript:alert(1)"` — rejected (regex guard).
4. Admin `create` on `/products/p1` with shadow field `isFeaturedHack: true` — rejected (`hasOnly`).
5. Admin `create` on `/products/p1` with `flowers` array of 20 items — rejected (`size() <= 12`).
6. Unauthenticated `get` on `/orders/BBJ-1001` — rejected (PII isolation).
7. Signed-in non-admin `list` on `/orders` — rejected (PII isolation).
8. Customer `create` on `/orders/BBJ-1001` with `status: "delivered"` — rejected (must be `'new'`).
9. Customer `create` on `/orders/BBJ-1001` with forged `createdAt` timestamp — rejected (`== request.time`).
10. Customer `create` on `/orders/BBJ-1001` with invalid phone `"abc"` or shadow field `discount: 999999` — rejected (regex + `hasOnly`).
11. Unauthenticated or non-admin `create` on `/admins/{selfUid}` — rejected (self-escalation blocked).
12. Spoofed email `mustafahr89@gmail.com` with `email_verified: false` attempting `update` on `/storeConfig/main` — rejected (`email_verified == true` check).
