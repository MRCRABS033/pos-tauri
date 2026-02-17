# Frontend Baseline (POS Tauri)

## Runtime baseline
- Angular runtime in repository: `17.x` (standalone APIs in uso).
- Estado requerido por lineamiento: Angular 20.
- Decisión conservadora actual: mantener compatibilidad runtime actual y aplicar refactor incremental sin breaking changes.

## Single source of truth (DTO)
- `auth`: `src/app/features/auth/dtos/*`
- `sales`: `src/app/features/sales/dtos/*`
- `returns`: `src/app/features/returns/dtos/*`
- `cash-flows`: `src/app/features/cash-flows/dtos/*`
- `cash-reconciliation`: `src/app/features/cash-reconciliation/dtos/*`
- `users`: `src/app/features/users/dtos/*`
- `categories`: `src/app/features/categories/dtos/*`
- `product`: usa DTOs de `product/*` y referencias canónicas de `categories/*`.

## DTO consistency fixes applied
- `product/category-response.schema.ts` ahora reexporta el schema canónico de categorías.
- `product/category-create.schema.ts` ahora reexporta el schema canónico de categorías.
- `product/product-response.schema.ts` limpia imports duplicados/huérfanos.

## Quality scripts baseline
- `lint`: `ng lint`
- `test`: `ng test`
- `test:ci`: `ng test --watch=false --browsers=ChromeHeadless`
