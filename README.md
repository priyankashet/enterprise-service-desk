# Relay — Enterprise Service Desk

A portfolio demonstration of an enterprise service desk and incident-management workspace built with Angular 22.3, TypeScript 6, Angular Signals, Reactive Forms and the modern Angular application builder.

> **Demo disclaimer:** All people, tickets, asset identifiers, SLA values and operational metrics are synthetic sample data. The application is a front-end portfolio project: it does not connect to a real ticketing platform, identity provider, database or notification service.

## Features

- Incident queue with text search and status/priority filters.
- Incident details panel with requester, department, asset and activity timeline.
- Create incident form with reactive validation.
- Assign an incident to the current demo user.
- Update incident status and record activity events.
- KPI cards derived from the current in-memory incident store.
- CSV export of the incident queue.
- Responsive enterprise workspace layout.
- Signal-based state and computed selectors through an injectable service.
- Angular standalone components, router and modern `@angular/build:application` builder.

## Technology

- Angular `^22.3.4`
- Angular CLI / Build `^22.3.2`
- TypeScript `^6.0.3`
- RxJS `^7.8.1`
- Node.js 22.24.0 recommended for the supplied Angular 22 toolchain

## Run locally

```bash
npm install
npm start
```

Open the local URL printed by Angular CLI (normally `http://localhost:4200`).

## Production build

```bash
npm run build
```

The application build is written to `dist/enterprise-service-desk`.

## Suggested walkthrough

1. Search for an incident by ID, title or requester.
2. Filter by priority and status.
3. Select an incident to inspect its details and activity timeline.
4. Assign it to the demo user or change its status.
5. Create a new incident and observe the KPI and queue updates.
6. Export the queue to CSV.

## Architecture

```text
src/app
  core/
    models/incident.model.ts
    services/incident-store.service.ts
  features/
    incidents/incident-workspace.component.ts
  app.component.ts
  app.routes.ts
```

`IncidentStoreService` owns the in-memory incident signal and computed KPIs. The incident workspace derives filtered rows from signals and uses Angular Reactive Forms to validate new incidents.

## Scope and next steps

The current release is intentionally front-end only. A production-ready implementation would add a secured API, persistent database, server-side authorisation, audit persistence, SLA scheduling, observability and integration tests.

## License

MIT. See [LICENSE](LICENSE).
