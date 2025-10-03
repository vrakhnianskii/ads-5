# Facebook Ads Analytics Module

## Overview

This project is a single-page application (SPA) providing comprehensive analytics and reporting for Facebook Ads. It allows users to manage and analyze advertising campaigns across multiple ad accounts, campaigns, ad sets, ads, and creative assets through a project-based structure. The platform aims to be a user-friendly tool for optimizing Facebook advertising spend and performance, offering robust dashboards and reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

The frontend is built with React 18, TypeScript 5, and Vite 5. It utilizes Wouter for routing, Redux Toolkit 2 for state management with localStorage sync, and TanStack React Query for server state. UI components are provided by Shadcn UI (built on Radix UI) and styled with Tailwind CSS, adhering to Material Design 3 principles with a custom theme system (light/dark modes). Key features include project management, multi-level asset selection, hierarchical navigation, report creation/management (pinning, tagging, cloning), and analytics dashboards with data visualization via Recharts and ECharts. It also incorporates advanced data tables with MUI X DataGrid Pro. A recent architectural change moved DashboardLayout to the App.tsx level for persistent sidebar display and smooth animations.

### Backend

The backend uses Express.js with TypeScript on Node.js, providing a RESTful API with a `/api` prefix. Future plans include Fastify 4, BullMQ for background jobs, Zod for validation, Redis for rate limiting, and Server-Sent Events (SSE).

### Data Storage

The application connects to an external PostgreSQL 15 database (flowise) via a `pg` (node-postgres) connection pool with direct SQL queries. The database includes tables for user management and Facebook advertising entities. Client-side state persistence is handled by Redux with localStorage. Redis 7 is planned for caching Graph API responses, aggregated report data, BullMQ queues, and request idempotency.

### UI/UX Decisions

The application follows Material Design 3 principles, optimized for data-heavy interfaces. It features a responsive layout with an icon sidebar, a main sidebar, and a content area. Key design elements include a comprehensive color palette with a dark mode focus, custom CSS variables, inline editing, modern dialog UIs, and a streamlined report creation workflow. The system supports date-based analytics tables with expandable rows, automatic cascading selection for nested elements, and configurable parent entity display with color-coded badges. Dashboard features include 6 metric cards with trend indicators and 3 configurable chart slots. Each chart slot uses a carousel/slider interface with 5 chart type slides (Line, Bar, Area, Pie, Mixed), navigable via dot indicators at the bottom. Clicking a dot completely switches to that chart type with no overlays. By default, the date range picker is set to the last 7 days (one week) for both charts and tables. All chart types support comparison data visualization: line charts show dashed lines for previous period data, bar charts use semi-transparent bars, area charts display dashed strokes with reduced opacity, and mixed charts combine both dashed lines and semi-transparent bars. Comparison data is labeled with "(Пред.)" suffix in legends and tooltips.

## External Dependencies

-   **PostgreSQL 15**: Primary database, connected via `pg` (node-postgres), hosted externally at 92.113.151.229.
-   **Wouter**: Client-side routing.
-   **Shadcn UI / Radix UI**: Core UI component library.
-   **Redux Toolkit 2**: State management with localStorage persistence.
-   **Tailwind CSS**: Utility-first CSS framework.
-   **React Hook Form**: Configured for form handling.
-   **@dnd-kit**: Configured for drag & drop functionality.
-   **Meta/Facebook Graph API (Planned)**: For fetching ad data and insights.
-   **Redis 7 (Planned)**: For caching, job queues (BullMQ), and rate limiting.
-   **Recharts / ECharts (Planned)**: For data visualization.
-   **MUI X DataGrid Pro (Planned)**: For advanced data tables.