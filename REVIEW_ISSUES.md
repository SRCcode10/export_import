# Review Issues

Generated before splitting the current working tree into feature commits.

## Backend auth and database

### Low: example auth secret is copy-pasteable

- File: `.env.example:3`
- The example contains a valid-looking Better Auth secret. The README says to replace it, but it is safer to use a clearly fake placeholder and document the length requirement.

## Mobile marketplace and shipments UI

### Medium: home search field does not filter or query anything

- File: `apps/mobile/app/(tabs)/index.tsx:68`
- `searchQuery` is updated by the input, but product rendering ignores it. Users can type into the search box with no visible effect.

### Medium: multiple visible actions are placeholders

- Files: `apps/mobile/app/(tabs)/index.tsx:112`, `apps/mobile/app/(tabs)/index.tsx:133`, `apps/mobile/app/(tabs)/index.tsx:158`, `apps/mobile/app/(tabs)/index.tsx:189`, `apps/mobile/app/(tabs)/index.tsx:216`, `apps/mobile/app/(tabs)/explore.tsx:109`, `apps/mobile/app/(tabs)/explore.tsx:239`
- Notification, filter, see-all, quote, add shipment, documents, and contact-agent controls are pressable but have no behavior.
- That is acceptable for a mock, but they should be disabled, hidden, or wired before this is presented as functional app UI.

### Low: lint warning for unused screen width

- File: `apps/mobile/app/(tabs)/index.tsx:22`
- `Dimensions.get('window')` assigns `width`, but the value is not used.

### Low: shipment mock data includes stale dates and an empty Delivered filter

- File: `apps/mobile/app/(tabs)/explore.tsx:30`
- On June 30, 2026, the first two shipment ETAs shown as `June 28, 2026` and `June 22, 2026` are already past, but still appear in non-delivered states.
- The `Delivered` filter can never show data because no mock shipment has `status: 'Delivered'`, and the screen has no empty state.

### Low: product image URLs are unused

- File: `apps/mobile/app/(tabs)/index.tsx:41`
- Product records include `imageUrl`, but the cards render a generic icon placeholder. This makes the listing feel incomplete and leaves remote image behavior untested.
