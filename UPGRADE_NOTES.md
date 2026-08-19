# Zoop quick-commerce upgrade

## Added

- One unified React application for customer and admin roles
- Role-aware login redirect and protected `/admin/**` frontend routes
- Backend role enforcement for admin, cart and customer-order APIs
- One Docker web container and one public UI URL (`http://localhost:5173`)
- PostgreSQL kept on the internal Docker network to avoid host port 5432 conflicts
- Customer latitude/longitude capture at checkout
- Haversine-distance nearest dark-store selection
- Configurable 12 km delivery radius and distance-based ETA
- Three seeded Bengaluru dark stores
- Atomic, pessimistically locked inventory reservation
- Optimistic inventory version field as an additional stale-write guard
- Serialized checkout per customer cart
- Customer cancellation endpoint and interface
- Transactional stock restoration on customer or admin cancellation
- Validated order-state transitions
- Live order refresh every 15 seconds
- Fulfilment store, distance and ETA in customer and admin views

## Deliberately not faked

Online payment and live delivery-partner GPS require external provider credentials
and production infrastructure. The project documents these as future integrations
instead of presenting placeholder UI as completed functionality.

## Configuration

The following properties are in `backend/src/main/resources/application.yml`:

```yaml
app:
  delivery:
    max-radius-km: 12
    base-eta-minutes: 10
    minutes-per-km: 2
```
