# Changes Log

## 2026-08-01

### Goal
Create the initial repository knowledge base and document the current application architecture without changing application code.

### Files Modified
- [docs/workflow.md](workflow.md)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The repository did not yet have a persistent, centralized source of truth for architecture, workflows, module boundaries, or future development notes.

### Summary of Implementation
Added a `docs/` folder with workflow, module, memory, and change-log documentation derived from the actual React, Express, Redux, and Mongoose code paths.

### Risks
- Documentation can drift if code changes are made without updating the docs.
- Some client-side service definitions describe planned endpoints that are not implemented on the current server.

### Side Effects
- No runtime behavior changed.
- Future contributors now have a shared starting point for understanding the system.

### Rollback Considerations
- Remove the `docs/` folder if the documentation approach needs to be replaced.

### Related Documentation Updates
- Initial documentation set created in `docs/`.

## 2026-08-01 - Auth Service Migration

### Goal
Start the MVC-to-MCS migration by extracting authentication and session handling into services.

### Files Modified
- [server/controllers/authController.js](../server/controllers/authController.js)
- [server/services/authService.js](../server/services/authService.js)
- [server/services/tokenService.js](../server/services/tokenService.js)
- [server/services/userService.js](../server/services/userService.js)
- [server/models/User.js](../server/models/User.js)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)

### Why This Change Was Made
The auth controller previously mixed request handling, business checks, token generation, and cookie setup. The password pre-save hook also had a correctness bug.

### Summary of Implementation
Moved auth orchestration into service modules, centralized JWT/cookie helpers, introduced a reusable user service, and fixed the password hashing hook to behave correctly on save.

### Risks
- Any mismatch in return shapes would break login/register consumers.
- Changing auth behavior can affect protected route assumptions on the client.

### Side Effects
- Auth logic is now easier to reuse for later invoice-related user lookups.
- Controllers are thinner and easier to migrate further.

### Rollback Considerations
- Revert the service extraction if a contract mismatch appears, but keep the password hook fix if possible.

### Related Documentation Updates
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)

## 2026-08-01 - Invoice Service Migration

### Goal
Move invoice orchestration and inventory mutation out of the controller into service modules.

### Files Modified
- [server/controllers/invoiceController.js](../server/controllers/invoiceController.js)
- [server/services/invoiceService.js](../server/services/invoiceService.js)
- [server/services/stockService.js](../server/services/stockService.js)
- [server/middleware/errorMiddleware.js](../server/middleware/errorMiddleware.js)
- [server/server.js](../server/server.js)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

### Why This Change Was Made
The invoice controller previously mixed HTTP handling with buyer lookup, stock reservation, lifecycle transitions, and deletion rollback.

### Summary of Implementation
Introduced an invoice service for request orchestration, a stock service for reservation/release/restoration, thin controller wrappers, and an Express JSON error middleware.

### Risks
- The stock workflow is now split across multiple service calls, so any mismatch in object shapes can affect invoice integrity.
- The new error handler changes how thrown service errors are serialized if future code depends on custom behavior.

### Side Effects
- Invoice controller logic is significantly thinner.
- The service layer now forms a reusable seam for later inventory and validation work.

### Rollback Considerations
- Revert the service extraction if a workflow regression appears, but preserve the error middleware if it continues to match the API contract.

### Related Documentation Updates
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

## 2026-08-01 - Inventory Service Migration

### Goal
Move inventory CRUD orchestration out of the controller while preserving the existing REST behavior.

### Files Modified
- [server/controllers/inventoryController.js](../server/controllers/inventoryController.js)
- [server/services/inventoryService.js](../server/services/inventoryService.js)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The inventory controller previously mixed request handling, ownership checks, and persistence logic.

### Summary of Implementation
Introduced an inventory service for list/create/update/delete orchestration and reduced the controller to thin HTTP wrappers.

### Risks
- The update endpoint still accepts arbitrary request bodies, so future validation work is still needed.
- Any change in service return shapes could affect the existing UI expectations.

### Side Effects
- Inventory controller logic is now aligned with the auth and invoice controller structure.
- The service layer now covers all current server domains.

### Rollback Considerations
- Revert the service extraction if the inventory UI contract breaks, but keep the docs aligned with whatever structure is restored.

### Related Documentation Updates
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

## 2026-08-01 - Validation Layer Migration

### Goal
Add route-level input validation before controller and service execution.

### Files Modified
- [server/middleware/validationMiddleware.js](../server/middleware/validationMiddleware.js)
- [server/validators/authValidators.js](../server/validators/authValidators.js)
- [server/validators/invoiceValidators.js](../server/validators/invoiceValidators.js)
- [server/validators/inventoryValidators.js](../server/validators/inventoryValidators.js)
- [server/routes/authRoutes.js](../server/routes/authRoutes.js)
- [server/routes/invoiceRoutes.js](../server/routes/invoiceRoutes.js)
- [server/routes/inventoryRoutes.js](../server/routes/inventoryRoutes.js)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

### Why This Change Was Made
The service layer expects structured request payloads, and validation should reject malformed input before business logic runs.

### Summary of Implementation
Added a reusable validation response middleware, route-specific validator arrays for auth, invoices, and inventory, and wired them into the existing route definitions.

### Risks
- Validation rules can become too strict and reject legacy payload shapes.
- The generic invoice update route still exists and may need future tightening if the client begins using it.

### Side Effects
- Controllers and services now receive cleaner payloads.
- The API contract is clearer for future tests.

### Rollback Considerations
- Remove the validators and middleware wiring if a route starts rejecting accepted client payloads, then narrow the rules incrementally.

### Related Documentation Updates
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

## 2026-08-01 - Test Suite Migration

### Goal
Add lightweight regression coverage for the service and validation layers using Node's built-in test runner.

### Files Modified
- [server/package.json](../server/package.json)
- [server/tests/testUtils.js](../server/tests/testUtils.js)
- [server/tests/authService.test.js](../server/tests/authService.test.js)
- [server/tests/invoiceService.test.js](../server/tests/invoiceService.test.js)
- [server/tests/inventoryService.test.js](../server/tests/inventoryService.test.js)
- [server/tests/validation.test.js](../server/tests/validation.test.js)
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

### Why This Change Was Made
The new service and validation layers needed regression coverage, and the project previously had no automated test suite.

### Summary of Implementation
Added a `node --test` script and built-in tests that stub model methods to verify auth, invoice, inventory, and validator behavior without a database.

### Risks
- The tests rely on stubbing module exports directly, so future refactors that change exports may require test updates.
- The suite is unit-level only and does not yet exercise HTTP routes end to end.

### Side Effects
- The server package now has a repeatable regression entry point.
- Future service changes can be checked quickly without starting MongoDB.

### Rollback Considerations
- Remove the test files and `node --test` script if the built-in test approach no longer fits the codebase.

### Related Documentation Updates
- [docs/modules.md](modules.md)
- [docs/project_memory.md](project_memory.md)
- [docs/workflow.md](workflow.md)

## 2026-08-01 - Transaction Safety Fix

### Goal
Make invoice create, status, and delete workflows atomic when MongoDB session support is available.

### Files Modified
- [server/services/invoiceService.js](../server/services/invoiceService.js)
- [server/services/stockService.js](../server/services/stockService.js)
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The invoice workflow previously mutated invoice and inventory documents across several writes without transaction boundaries.

### Summary of Implementation
Added a transaction wrapper around invoice create, accept/reject, payment, and delete flows and passed sessions through the stock mutation helpers.

### Risks
- Transactions require MongoDB session support, so production deployment must use a compatible topology.
- The code falls back to non-transactional execution when sessions are unavailable, which preserves testability but not atomicity.

### Side Effects
- The highest-risk invoice workflow now rolls back on failure when sessions are available.
- The test suite still runs without a live MongoDB connection.

### Rollback Considerations
- Remove the session wrapper if deployment topology does not support MongoDB transactions, but reintroduce a compensating strategy.

### Related Documentation Updates
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)

## 2026-08-01 - Invoice Mutation Tightening

### Goal
Remove the broad generic invoice update endpoint and keep invoice mutations on explicit lifecycle routes only.

### Files Modified
- [server/controllers/invoiceController.js](../server/controllers/invoiceController.js)
- [server/services/invoiceService.js](../server/services/invoiceService.js)
- [server/routes/invoiceRoutes.js](../server/routes/invoiceRoutes.js)
- [server/validators/invoiceValidators.js](../server/validators/invoiceValidators.js)
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The generic invoice update path allowed broad document mutation and was not used by the client.

### Summary of Implementation
Removed the unused update route, controller handler, service helper, and validator scaffolding so invoice changes now flow only through status and delete endpoints.

### Risks
- Any external consumer relying on the removed route would break.
- Future additions need to go through dedicated workflow endpoints instead of reopening the generic update surface.

### Side Effects
- The invoice API contract is smaller and more explicit.
- The risk of arbitrary invoice document mutation is reduced.

### Rollback Considerations
- Reintroduce a narrowly scoped update endpoint only if a real use case appears and it can be validated field-by-field.

### Related Documentation Updates
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)

## 2026-08-01 - HTTP Config Unification

### Goal
Remove hardcoded localhost URLs from the client services and make the server CORS origin configurable.

### Files Modified
- [client/src/services/api.js](../client/src/services/api.js)
- [client/src/features/auth/authService.js](../client/src/features/auth/authService.js)
- [client/src/features/invoices/invoiceService.js](../client/src/features/invoices/invoiceService.js)
- [client/src/services/inventoryService.js](../client/src/services/inventoryService.js)
- [server/server.js](../server/server.js)
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The client and server hardcoded different localhost endpoints, which made the deployment story brittle and inconsistent.

### Summary of Implementation
Moved the client feature services onto the shared Axios client, corrected the API base URL fallback, and made the server CORS origin configurable via `CLIENT_ORIGIN`.

### Risks
- If `VITE_API_URL` or `CLIENT_ORIGIN` are misconfigured, requests will fail at runtime.
- The shared Axios client still includes request interceptor behavior that future consumers should understand.

### Side Effects
- There is now one canonical client HTTP configuration path.
- Development and production deployments can override the endpoints without editing source files.

### Rollback Considerations
- Restore the hardcoded URLs only if the environment-based deployment model is no longer desired.

### Related Documentation Updates
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)

## 2026-08-01 - Inventory Update Hardening

### Goal
Prevent arbitrary request bodies from reaching the inventory update persistence layer.

### Files Modified
- [server/services/inventoryService.js](../server/services/inventoryService.js)
- [server/tests/inventoryService.test.js](../server/tests/inventoryService.test.js)
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)
- [docs/changes.md](changes.md)

### Why This Change Was Made
The inventory update endpoint previously forwarded the raw request body into Mongoose, which allowed unintended field mutation.

### Summary of Implementation
Added a whitelist that only permits `name`, `description`, `price`, and `quantity`, and added a regression test to ensure extra keys are stripped before update.

### Risks
- Clients that were sending unsupported fields will no longer see those values persisted.
- The validator layer should continue to be kept in sync with the server-side whitelist.

### Side Effects
- Inventory updates are now constrained to the intended business fields.
- Ownership and mutation behavior remain unchanged.

### Rollback Considerations
- Expand the whitelist only if a real business requirement emerges and the new field is validated explicitly.

### Related Documentation Updates
- [docs/workflow.md](workflow.md)
- [docs/project_memory.md](project_memory.md)
