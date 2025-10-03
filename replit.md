# Facebook Ads Analytics Module

## Overview

This project is a single-page application (SPA) designed as a comprehensive analytics and reporting platform for Facebook Ads. Its primary purpose is to provide users with dashboards to manage and analyze their Facebook advertising campaigns across multiple ad accounts, campaigns, ad sets, ads, and creative assets. The platform organizes data through a project-based structure, allowing users to group and analyze their advertising data efficiently. The business vision is to offer a robust, user-friendly tool for optimizing Facebook advertising spend and performance.

## Recent Changes

### Dashboard Integration (October 3, 2025)
- **Dashboard Components**: Successfully integrated pre-built dashboard components from `dashboard-export` folder
  - Added 5 components: DashboardMetricCards, DashboardChartGrid, ChartSlot, ChartConfigDialog, ChartWidgets
  - Added chartDataUtils.ts utility library for data transformation
  - Updated reportsSlice.ts with ChartType and ChartSlotConfig types, plus updateChartSlot/removeChartSlot reducers
  - Integrated dashboards into AnalyticsPage before tabs section
  - Fixed ChartSlot to handle both direct metrics and subcategories structure from metricCategories
  - Dashboard features 6 metric cards (Impressions, Clicks, Spend, Conversions, CTR, CPC) with trend indicators
  - 3 configurable chart slots - each slot shows ALL chart types simultaneously
  - Chart configurations auto-save to Redux/localStorage per report
  - Layout reorganized: charts positioned above metric cards
  - Responsive grid layout: 3 charts displayed in a row on medium+ screens
- **Multi-Chart Widget System** (October 3, 2025)
  - Redesigned chart widget system to show all chart types simultaneously
  - Removed chart type selection from configuration dialog - users only select metrics
  - Each chart slot displays all 5 chart types (Line, Bar, Area, Pie, Mixed) in horizontal scrollable container
  - All charts share the same selected metrics and display options (legend, grid)
  - Users can scroll horizontally to compare same data across different visualization types
  - Each chart labeled with uppercase header (LINE CHART, BAR CHART, etc.)
  - Mixed chart logic handles single metric by displaying it as line chart
  - Settings dialog simplified to: title, metrics selection, legend toggle, grid toggle
- **Calendar Integration**: Connected calendar date picker with dashboards and analytics table
  - All chartDataUtils functions updated to accept DateRange period parameters
  - Period filtering implemented via filterDatesByPeriod helper function
  - Dashboards (metric cards and charts) now filter data based on selected periodA (primary period)
  - Metric cards calculate trends by comparing periodA vs periodB (comparison period)
  - Charts display data only for selected date range from calendar
  - Table rows show trend indicators (TrendingUp/Down/Minus icons with percentages) below metric values
  - Trend indicators use reversed color logic for cost metrics (green=decrease, red=increase)
  - calculateItemMetricChange function computes period-over-period changes for each table item
  - Real-time synchronization: changing calendar dates updates all dashboards and table trends automatically
- **Mock Data**: Extended mock data generation to 60 days for period comparison
  - Updated getLast60Days() function to generate data for two-month period
  - All metrics (campaigns, ad sets, ads, creatives) now have 60 days of historical data
  - Data includes realistic variations across metrics: impressions, reach, clicks, spend, conversions, CTR, CPC
  - Default periods: periodA = last 30 days, periodB = previous 30 days (for month-over-month comparison)

### Dashboard Data Integration (October 3, 2025)
- **Mock Data & Initial State**: Added test project with demo data in Redux initialState
  - Created "Facebook Ads Demo" project with sample report and 3 campaigns selected
  - Extended mock data to 60 days for month-over-month comparison
  - Added localStorage check to use initialState when storage is empty
  - Default calendar periods: periodA (last 30 days), periodB (previous 30 days)
- **Date Filtering Fix**: Corrected date parsing throughout application
  - Fixed filterDatesByPeriod to parse DD.MM.YYYY format (Russian locale) instead of YYYY-MM-DD
  - Created global filterDatesByPeriod function in AnalyticsPage to avoid duplication
  - Table now filters dates based on selected calendar period (periodA)
  - Dashboard charts and metric cards use same date filtering logic
  - Calendar date changes update both dashboard and table in real-time

### GitHub Import Setup (October 3, 2025)
- **Replit Environment Configuration**: Successfully configured the application to run in Replit
  - Fixed workflow command to use `npx tsx` instead of `tsx` for proper execution
  - Verified Vite dev server configuration with `allowedHosts: true` for Replit proxy compatibility
  - Confirmed database connection to external PostgreSQL (flowise) is working
  - Application running successfully on port 5000 with webview output
  - Frontend properly loads with sidebar navigation and projects page

### Previous Changes (October 2, 2025)

### Parent Entity Display & Filters (Latest)
- **Header Bar Enhancements**: Added attribution selection and date comparison controls
  - Attribution selector (7-day click, 1-day click, 28-day click)
  - Date range input for primary period
  - Comparison date input for period comparison
- **Basic Filters Panel**: Search and status filter above table
  - Search by name with icon
  - Status dropdown filter (All/Active/Paused)
  - Modal filters button for advanced settings
- **Parent Entity Display Modal**: Configurable parent display settings
  - Radio group to select parent level: Account/Campaign/Ad Set/None
  - Saves preference per report
  - Color-coded badges for visual differentiation
- **Hierarchical Data Structure**: Added `itemHierarchy` in mockMetricsData
  - Maps each entity to its parent entities (account → campaign → adset)
  - Supports multi-account scenarios (Nike Russia, Adidas Sport, Puma Active, Reebok Fit)
- **Parent Display in Table**: Shows parent with color badge above item name
  - Badge with parent name (e.g., "Nike Russia" in blue)
  - Text line: "Кабинет: Nike Russia"
  - Different colors per parent for quick visual identification
- **Creative Thumbnails**: 48x48px images displayed left of creative names (not separate column)

### Analytics Table Enhancements
- **Per-Column Filtering System**: Comprehensive filtering system for all table columns
  - Filter icons in **every column header** (Date, Status, and all metrics)
  - Popover-based filter UI with column-specific options
  - **Date column filters**: От А до Я, От Я до А, Содержит, Не содержит
  - **Status column filters**: Checkbox selection of real Facebook Ads statuses (Активно, На паузе, На проверке, Отклонено, В архиве, Завершено)
  - **Numeric filters** (Metric columns): От большего к меньшему, От меньшего к большему, Больше, Меньше, Равно, Между, Содержит, Не содержит
  - Visual indication: Active filters highlighted with primary color
  - Filter state persists in component state (columnFilters)
  - Filtered data computed via useMemo for performance
  - Summary rows and aggregated metrics recalculate based on filtered data
  - Master checkbox "Select All" respects current filters
- **Checkboxes for Selective Row Inclusion**: Added checkboxes to analytics table child rows for selective inclusion in parent row aggregates
  - Master checkbox in table header for selecting/deselecting all dates
  - Date-level checkboxes control all child items
  - Item-level checkboxes for granular control
  - Checkboxes automatically pre-selected for all items by default using useEffect
  - Parent row metrics dynamically recalculate based only on checked child items
  - Enables users to filter out specific campaigns/ad sets/ads/creatives from date-level totals
- **Status Column**: Added Status column to analytics table showing Active/Paused states
  - Color-coded badges: green for Active, gray for Paused
  - Date rows show "Активно" if any child is Active
  - Added status field to all mock data (campaigns, ad sets, ads, creatives)
- **Updated Mock Data**: Enhanced `mockItemNames` with status field and thumbnails for all items
- **Metrics Panel Scrolling**: Added vertical scrolling to metrics hover panel for better accessibility

### Metrics Organization Improvements
- **Updated Category Icons**: Refined icons for better semantic clarity
  - Creative Formats: Palette → Sparkles
  - Messaging: MessageCircle → MessageSquare
  - Attribution: GitBranch → Share2
- **10 Major Categories**: Performance, Clicks & Traffic, Conversions, E-commerce, Engagement, Video, Creative Formats, Messaging, Quality & Rankings, Attribution
- All metrics organized into logical subcategories with h3 headers

### Replit Environment Setup
- Created `shared/schema.ts` with basic User types for the fullstack template structure
- Configured workflow "Start application" to run on port 5000 with webview output
- Database connection to external PostgreSQL successfully established
- Deployment configuration set for autoscale with build and production commands

### Redux Performance Optimization
- Created `client/src/store/selectors.ts` with memoized selectors using `createSelector` from Redux Toolkit
- Fixed Redux selector warnings by eliminating inline empty array creation (`|| []`) that caused unnecessary re-renders
- Updated all components to use memoized selectors:
  - `Sidebar.tsx`
  - `SelectionPage.tsx`
  - `AnalyticsPage.tsx`
  - `MetricPresetToolbar.tsx`
- Implemented consistent EMPTY_ARRAY reference for better performance
- Memoized selectors: `selectCurrentProject`, `selectCurrentProjectReports`, `selectCurrentReport`, `selectCurrentProjectMetricPresets`

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend

The frontend is built with **React 18**, **TypeScript 5**, and **Vite 5**. It uses **Wouter** for routing, **Redux Toolkit 2** for state management (with localStorage sync), and **TanStack React Query** for server state. The UI components are provided by **Shadcn UI** (built on Radix UI) and styled with **Tailwind CSS**, adhering to Material Design 3 principles with a custom theme system (light/dark modes). Key features include project management, multi-level asset selection, hierarchical navigation, report creation/management (pinning, tagging, cloning), and analytics dashboards. Data visualization is planned with **Recharts** and **ECharts**, and advanced data tables with **MUI X DataGrid Pro**.

### Backend

The backend uses **Express.js** with **TypeScript** running on Node.js, currently with a minimal in-memory storage. It provides a RESTful API with a `/api` prefix. Future plans include **Fastify 4**, **BullMQ** for background jobs, **Zod** for validation, **Redis** for rate limiting, and **Server-Sent Events (SSE)**.

### Data Storage

The application connects to an external **PostgreSQL 15** database (flowise) hosted at 92.113.151.229, managed via a **pg** (node-postgres) connection pool with direct SQL queries. The database includes 41 tables for user management (user, organization, workspace) and Facebook advertising entities (facebook_ad_account, facebook_page, facebook_pixel, etc.). Client-side state persistence is handled by Redux with localStorage. Future plans involve **Redis 7** for caching Graph API responses, aggregated report data, BullMQ queues, and request idempotency.

### UI/UX Decisions

The application follows Material Design 3 principles, optimized for data-heavy interfaces. It uses the Roboto font, a comprehensive color palette with a dark mode focus, and custom CSS variables. The layout is responsive, featuring an icon sidebar, a main sidebar, and a content area. Enhancements include inline editing for names, direct tag removal, modern dialog UIs, a streamlined report creation workflow with automatic naming, and scrollable lists for large datasets. A recent architectural change moved the DashboardLayout to the App.tsx level for persistent sidebar display across routes, enabling smooth collapse/expand animations and page-specific sidebar visibility. Metric preset management with inline editing, modal selection dialog, date-based analytics tables with expandable rows, and automatic cascading selection for nested elements further enhance usability.

## External Dependencies

-   **Meta/Facebook Graph API**: Planned integration via Axios for fetching ad accounts, campaigns, ad sets, ads, creatives, and insights data.
-   **PostgreSQL 15**: Primary database, connected via `pg` (node-postgres) pool, hosted externally at 92.113.151.229.
-   **Redis 7**: Planned for caching (Graph API responses, aggregated data), job queues (BullMQ), and rate limiting.
-   **Wouter**: Client-side routing.
-   **Shadcn UI / Radix UI**: Core UI component library.
-   **Redux Toolkit 2**: State management with custom middleware for localStorage persistence.
-   **Tailwind CSS**: Utility-first CSS framework for styling.
-   **Recharts / ECharts**: Planned for data visualization.
-   **MUI X DataGrid Pro**: Planned for advanced data tables.
-   **React Hook Form**: Configured for form handling.
-   **@dnd-kit**: Configured for drag & drop functionality.