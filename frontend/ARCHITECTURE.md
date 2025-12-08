# Football Match Management App - Architecture Document

## System Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│              WeChat Mini Program (Taro)             │
├─────────────────────────────────────────────────────┤
│                   Pages (页面层)                     │
│  ┌──────────┬─────────┬─────────┬──────────┐       │
│  │  Home    │ Schedule│Standings│  Teams   │       │
│  └──────────┴─────────┴─────────┴──────────┘       │
├─────────────────────────────────────────────────────┤
│              Components (组件层)                     │
│  ┌──────────┬────────────────┬──────────┐          │
│  │MatchCard│ StandingsTable  │ TeamCard │          │
│  └──────────┴────────────────┴──────────┘          │
├─────────────────────────────────────────────────────┤
│              Utils & Services (业务逻辑)             │
│                  src/utils/helpers                  │
├─────────────────────────────────────────────────────┤
│                 API Layer (API层)                   │
│            src/api/football.ts (API Client)        │
├─────────────────────────────────────────────────────┤
│                Backend API Server                   │
│   (Tournaments, Teams, Matches, Standings APIs)    │
└─────────────────────────────────────────────────────┘
```

## Layered Architecture

### 1. Presentation Layer (UI Layer)
**Location**: `src/pages/` and `src/components/`

**Responsibilities**:
- Page layout and structure
- Component rendering
- User interaction handling
- State management (useState, useEffect)

**Main Files**:
- `pages/index/index.tsx` - Home page with matches and tournaments
- `pages/schedule/index.tsx` - Match schedule view
- `pages/standings/index.tsx` - Tournament standings
- `pages/teams/index.tsx` - Teams list
- `pages/match-detail/index.tsx` - Match details
- `pages/team-detail/index.tsx` - Team roster and details
- `components/MatchCard/index.tsx` - Match card component
- `components/StandingsTable/index.tsx` - Standings table component
- `components/TeamCard/index.tsx` - Team card component

### 2. Business Logic Layer (Utilities)
**Location**: `src/utils/`

**Responsibilities**:
- Data transformation and formatting
- Date/time formatting
- Helper functions
- Common utility functions

**Main Files**:
- `utils/helpers.ts` - Common utility functions

### 3. Data Access Layer (API)
**Location**: `src/api/`

**Responsibilities**:
- External API calls
- Network request handling
- Error handling
- Response transformation

**Main Files**:
- `api/football.ts` - Football API client wrapper

### 4. Type Definitions
**Location**: `src/types/`

**Responsibilities**:
- TypeScript type definitions
- Interface definitions
- Type guards

## Data Flow

### Page Load Flow

```
Page Component Mounted
  ↓
useEffect Hook Triggered
  ↓
API Call via football.ts
  ↓
Backend API Server
  ↓
Database Query
  ↓
Parse/Transform Response
  ↓
setState() with new data
  ↓
Component Re-render
  ↓
Display on Page
```

### API Call Flow

```
Frontend Component
  ↓
apiCall(endpoint, options)
  ↓
fetch(`${API_BASE_URL}${endpoint}`, ...)
  ↓
Backend API Route Handler
  ↓
Business Logic / Database Query
  ↓
JSON Response
  ↓
Parse & Return to Component
  ↓
Update State
```

## Type Definitions

### Tournament
```typescript
interface Tournament {
  id: string;
  name: string;
  season: string;
  status: string;
}
```

### Team
```typescript
interface Team {
  id: string;
  name: string;
  university_name?: string;
  logo_url?: string;
  players?: Player[];
  tournament_id: string;
}
```

### Player
```typescript
interface Player {
  id: string;
  name: string;
  jersey_number?: number;
  position?: string;
  height?: number;
  weight?: number;
  date_of_birth?: string;
}
```

### Match
```typescript
interface Match {
  id: string;
  home_team_name: string;
  away_team_name: string;
  home_score: number;
  away_score: number;
  match_date: string;
  match_time: string;
  status: string;
  venue?: string;
  goals?: Goal[];
  cards?: Card[];
}
```

### Standing
```typescript
interface Standing {
  id: string;
  rank: number;
  team_name: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
}
```

## Component Tree

```
App
├── IndexPage
│   ├── Loading State
│   ├── Error State
│   ├── Data State
│   │   ├── Tournaments Filter
│   │   └── MatchCard[] (Multiple matches)
│   └── TabBar Navigation
│
├── SchedulePage
│   ├── Tournament Filter
│   ├── Status Filter
│   └── MatchCard[] (Filtered matches)
│
├── StandingsPage
│   ├── Tournament Selector
│   └── StandingsTable
│
├── TeamsPage
│   ├── Tournament Filter
│   └── TeamCard[] (Multiple teams)
│
├── MatchDetailPage
│   ├── Match Info Header
│   ├── Match Score
│   ├── Goals List
│   ├── Cards List
│   └── Match Timeline
│
└── TeamDetailPage
    ├── Team Header (Logo, Name)
    ├── Team Stats
    └── Player List
        └── Player Card[] (Players)
```

## Page Components Details

### Index Page (Home)
- Displays upcoming and recent matches
- Shows tournament selector
- Fetches tournaments and matches on load
- Handles loading and error states

### Schedule Page
- Lists all matches with filtering
- Filter by tournament
- Filter by status (scheduled, playing, finished)
- Shows match details in card format

### Standings Page
- Displays tournament standings table
- Fetches specific tournament standings
- Shows team rank, wins, losses, goals, points
- Sortable and filterable

### Teams Page
- Lists all teams
- Filter by tournament
- Shows team cards with logo and name
- Navigate to team detail page

### Match Detail Page
- Full match information
- Displays goals scored
- Shows cards (yellow/red) issued
- Match status and timeline
- Venue and other details

### Team Detail Page
- Team information and logo
- Player roster with positions
- Player stats
- Team statistics

## Error Handling

### Three-Layer Error Handling

**API Layer** (`football.ts`):
```typescript
try {
  const response = await fetch(...);
  if (!response.ok) {
    throw new Error(data.error || 'API request failed');
  }
  return response.json();
} catch (error) {
  throw error;
}
```

**UI Layer** (Pages):
```typescript
try {
  const data = await api.list();
  setData(data);
} catch (err) {
  const errMsg = err instanceof Error ? err.message : String(err);
  setError(errMsg);
}
```

**User Feedback**:
- Loading state shown during requests
- Error message displayed to user
- Retry button provided on error

## Performance Optimizations

### Implemented
1. **Lazy Loading**: Components loaded on-demand
2. **Error Boundaries**: Graceful error handling
3. **State Management**: Local component state (useState)
4. **Memoization**: React.memo for components

### Potential Future Optimizations
1. **Caching**: Implement Taro.storage for API responses
2. **Virtual Lists**: For large data sets
3. **Image Optimization**: Lazy load images
4. **Prefetching**: Pre-fetch next page data

## Dependencies

### Core Framework
- `@tarojs/taro` - Mini program framework
- `@tarojs/components` - Taro UI components
- `react` - UI library
- `react-dom` - React DOM binding

### Utilities
- `axios` - HTTP client (if used)

### Development
- `typescript` - Type checking
- `sass` - CSS preprocessing
- `eslint` - Code linting

## Configuration

### Taro App Config (`src/app.config.ts`)
- Page routes
- Tab bar configuration
- Window settings
- Navigation bar setup

### Build Config (`tsconfig.json`)
- TypeScript compilation settings
- Module resolution
- Strict mode enabled

## Styling System

### CSS Modules
Each page and component has its own `.module.scss` file:
- `pages/*/index.module.scss`
- `components/*/index.module.scss`

### Global Styles
- `app.scss` - Global styles

### Style Variables (recommended)
```scss
$primary-color: #1f90f0;
$border-color: rgba(0, 0, 0, 0.1);
$padding-large: 32px;
$padding-base: 16px;
```

## Dependency Relationships

```
UI Layer (Pages, Components)
  ↓
  Business Logic Layer (Utils)
  ↓
  API Layer (API Client)
  ↓
  Taro Framework
  ↓
  WeChat Mini Program API
```

**Key Principle**: Upper layers depend on lower layers, not vice versa (unidirectional dependency)

## Testing Strategy

### Unit Tests
- Utility functions in `utils/helpers.ts`
- API response handling

### Integration Tests
- API calls + data processing
- Page component + child components

### E2E Tests
- Complete user workflows
- Manual testing in WeChat DevTools

## Extension Points

### Adding a New Page
1. Create directory: `src/pages/newpage/`
2. Create component: `newpage/index.tsx`
3. Create styles: `newpage/index.module.scss`
4. Register in `src/app.config.ts` pages array
5. Add to tab bar if needed

### Adding a New API Endpoint
1. Add to `src/api/football.ts`
2. Define request/response types
3. Implement error handling
4. Use in page components

### Adding a New Component
1. Create directory: `src/components/ComponentName/`
2. Create component: `ComponentName/index.tsx`
3. Create styles: `ComponentName/index.module.scss`
4. Export from component index
5. Import and use in pages

## Security Considerations

- All API calls use HTTPS
- No sensitive data stored in localStorage
- No hardcoded API keys
- No console logging in production
- User input validation

---

**Last Updated**: 2024-12-08
**Version**: 1.0.0
