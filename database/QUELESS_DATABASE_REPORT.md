# QueLess Database Design and Demonstration Data

## Project overview

QueLess is a digital queue and appointment management application. The React/Vite client talks to a Node.js/Express API, which persists customer, staff, business, appointment, and queue data in MySQL. The existing API SQL in `server/src/routes/` and `server/src/services/` uses the normalized entities documented here.

This report accompanies a separate, isolated demonstration database named `queless_demo`. Importing these files does not change the existing `QueLess` database, backend configuration, APIs, or frontend. When the project is ready to use this dataset, point the server's `DB_NAME` at `queless_demo` after reviewing the demo credentials and data.

## Files and import order

1. `database/queless_demo_schema.sql` creates the isolated schema, nine tables, keys and constraints, indexes, a duration trigger, and two reporting views.
2. `database/queless_demo_seed.sql` reloads deterministic sample data. It clears rows in the demo tables before seeding and prints the resulting table counts.

Run from the project root with a local MySQL 8.0+ server:

```bash
mysql -u root -p < database/queless_demo_schema.sql
mysql -u root -p < database/queless_demo_seed.sql
```

All generated demo accounts use the existing project demo password, `password123`. The seed file is intended only for the isolated demo schema. Re-running it clears and recreates its sample rows.

## Tables and purpose

| Table | Purpose | Main relationships | Seed rows |
|---|---|---|---:|
| `users` | Customer identity and password hash for customer authentication and queue ownership. | One customer can have appointments, queue entries, and notifications. | 150 |
| `businesses` | Business branches, category, address, coordinates, hours, and operational state. | Parent of services and staff; referenced by queues. | 100 |
| `services` | Services offered by a branch and their default estimated duration. | Belongs to one business; referenced by queues and appointments. | 300 |
| `staff` | Staff authentication, role, and business association. | Each staff member belongs to a business. | 100 |
| `queues` | A service's daily queue at a business, including current token and open/paused/closed state. | One queue has many queue entries; each queue belongs to a business and service. | 2,100 |
| `appointments` | Customer reservations for a service at a date and time, with lifecycle status. | Belongs to one customer and one service; may be linked to a queue entry. | 150 |
| `queue_entries` | Ordered customer, appointment, and walk-in tokens with timestamps and status. | Belongs to a queue; can reference a customer or appointment, or contain walk-in details. | 700 |
| `service_duration_history` | Observed durations for completed visits, used to calculate service averages. | Each sample references one service and one completed queue entry. | 150 |
| `notifications` | Customer-facing queue, appointment, and system updates with read state. | Each notification belongs to one customer. | 300 |

## Relationships and integrity

- A business has many services, staff members, and daily queues.
- Each service can appear in queues on different dates and can be selected for many appointments.
- A customer can make many appointments and receive many queue entries and notifications.
- A queue contains tokens ordered by `token_number`; a unique key prevents token duplication within one queue.
- A queue entry can represent an appointment, an authenticated customer joining a live queue, or a walk-in. The ownership check requires at least one customer, appointment, or walk-in identity.
- Foreign keys protect these relationships. Unique constraints prevent duplicate emails, duplicate service names within a business, duplicate daily service queues, duplicate appointment slots, and duplicate queue tokens.

## Views, trigger, and indexes

- `active_queue_overview` joins entries to queue, business, service, and customer details for staff and display screens.
- `service_performance_summary` aggregates completed visit counts and average observed duration per service, falling back to the configured default duration when no samples exist.
- `trg_record_service_duration` records a duration when a queue entry transitions to `Completed` with call and completion timestamps. The seed inserts its sample history directly so the demonstration data is populated immediately.
- Lookup indexes cover business category/name, business services, customer appointment dates, queue lookup by branch/service/date, queue entry status/token ordering, and unread notification lookups.

## Demonstration dataset

The seed creates 150 customers, 100 businesses, 300 services, 100 staff accounts, 2,100 daily queues, 150 appointments, 700 queue entries, 150 service-duration observations, and 300 notifications. Thus every base table contains at least 100 rows, while foreign keys and status values keep the generated records joinable for common demonstrations.

The schema follows the column names used by the current API, including `Salon & Spa` as a business category. It remains separate from `database/schema.sql` and `database/seed.sql` until you choose to connect it to the server configuration.
