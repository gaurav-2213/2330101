# Campus Notification System

A production-style **Next.js** campus notification dashboard with responsive Material UI components, unread/read persistence, priority ranking, search, and dark mode support.

## Features

- `Next.js` App Router with React and TypeScript
- Material UI-only interface
- Notifications fetched from a remote API with authorization support
- All Notifications page with filtering, pagination, search, and notification read tracking
- Priority Inbox page showing top unread alerts by importance and recency
- Dark mode toggle and persisted theme preference
- LocalStorage persistence for viewed notifications and user theme preference
- Responsive layout with AppBar, Drawer, Cards, Grid, Chips, Pagination, Select, Snackbar, and loading/error states

## Project Structure

- `src/app/page.tsx` — All Notifications page
- `src/app/priority/page.tsx` — Priority Inbox page
- `src/components/Navbar.tsx` — Navigation bar and mobile drawer
- `src/components/NotificationCard.tsx` — Single notification card UI
- `src/components/NotificationList.tsx` — Responsive list of notifications
- `src/components/FilterBar.tsx` — Type, page size, and search controls
- `src/components/Loading.tsx` — Loading state display
- `src/components/ErrorState.tsx` — Error state display and retry button
- `src/components/Providers.tsx` — MUI ThemeProvider and dark mode persistence
- `src/hooks/useNotifications.ts` — reusable notification fetching hook
- `src/utils/priority.ts` — frontend priority scoring utility
- `src/utils/storage.ts` — localStorage persistence helpers
- `src/types/notification.ts` — notification TypeScript interface

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open the app in your browser:
   ```bash
   http://localhost:3000
   ```

## API Configuration

The app reads the API URL and bearer token from environment variables:

- `NEXT_PUBLIC_NOTIFICATIONS_API_URL`
- `NEXT_PUBLIC_NOTIFICATIONS_API_KEY`

Use the provided Postman token in `.env.local` to authenticate requests.

## Usage

- `/` — All Notifications page
- `/priority` — Priority Inbox page

### All Notifications Page

- Filter by `Event`, `Result`, or `Placement`
- Search messages by keyword
- Paginate with page controls
- Click a notification to mark it as read
- Read items appear muted, unread items remain highlighted

### Priority Inbox Page

- Select `Top 10`, `Top 15`, or `Top 20`
- The app ranks unread notifications using weights:
  - Placement = 3
  - Result = 2
  - Event = 1
- Newer notifications rank higher within the same weight bucket

## Notes

- The app uses only Material UI components for styling
- No hardcoded notification data is used
- The UI handles loading, error, empty, and retry states
- Dark mode and notification state are persisted across sessions
