# Football Match Management WeChat Mini App

A WeChat mini program for managing football match schedules, standings, and team information. Built with Taro v4 and React.

## Features

- ⚽ Football match scheduling and tracking
- 📊 Tournament standings and statistics
- 👥 Team and player management
- 📱 Responsive design optimized for mobile devices
- ⚡ Built with Taro v4 for WeChat compatibility

## Project Structure

```
frontend/
├── src/
│   ├── pages/          # Page components
│   │   ├── index/      # Home page
│   │   ├── schedule/   # Match schedule
│   │   ├── standings/  # Tournament standings
│   │   ├── teams/      # Teams list
│   │   ├── match-detail/  # Match details
│   │   └── team-detail/   # Team details
│   ├── components/     # Reusable components
│   │   ├── MatchCard/
│   │   ├── StandingsTable/
│   │   └── TeamCard/
│   ├── api/            # API integrations
│   │   └── football.ts # Football API client
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript type definitions
│   ├── app.config.ts   # Taro app configuration
│   ├── app.ts          # App entry point
│   └── index.html      # HTML template
├── dist/               # Build output (WeChat mini program files)
├── project.config.json # WeChat mini program config
└── package.json        # Dependencies
```

## Prerequisites

- Node.js v16+ and npm/yarn
- WeChat DevTools (for testing and deployment)
- A WeChat mini program AppID
- A backend API server (for football data endpoints)

## Setup & Development

### Frontend Setup

```bash
cd frontend
npm install
npm run dev:weapp    # Start development server (for weapp)
npm run dev:h5       # Start development server (for web)
```

### Build for Production

```bash
cd frontend
NODE_ENV=production npm run build:weapp
```

The build output will be in `frontend/dist/`

## API Configuration

Update the API base URL in `frontend/src/api/football.ts`:

```typescript
const API_BASE_URL = 'https://your-api-server.com';
```

### Available Endpoints

The app expects the following API endpoints:

- `GET /api/tournaments` - List all tournaments
- `GET /api/tournaments/:id` - Get tournament details
- `GET /api/teams` - List all teams
- `GET /api/teams/:id` - Get team details with players
- `GET /api/matches` - List all matches
- `GET /api/matches/:id` - Get match details
- `GET /api/standings` - List standings
- `GET /api/tournaments/:id/standings` - Get tournament standings
- `POST /api/matches` - Create new match
- `PUT /api/matches/:id` - Update match
- `POST /api/teams` - Create new team
- `PUT /api/teams/:id` - Update team

## WeChat Mini Program Configuration

Before deploying, you need to configure your WeChat mini program:

### 1. Configure AppID

Update `frontend/project.config.json`:
```json
{
  "appid": "YOUR_WECHAT_APPID"
}
```

Get your AppID from [WeChat Mini Program Backend](https://mp.weixin.qq.com/) → Development → Development Settings

### 2. Add Network Domain Whitelist

In WeChat Mini Program Backend:
1. Go to: Development → Development Settings
2. Add to "request domain whitelist":
   - Your API server domain (e.g., `https://api.example.com`)

> ⚠️ **Note**: Changes to domain whitelist take ~5 minutes to take effect

### 3. Open in WeChat DevTools

1. Install [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. Open WeChat DevTools
3. Click "Import Project" and select `frontend/` directory
4. Select `frontend/dist/` as the source directory
5. WeChat DevTools will recognize the mini program and show a preview

## Pages

### Home Page (`pages/index`)
- Displays upcoming and recent matches
- Shows tournaments overview
- Quick navigation to other sections

### Schedule (`pages/schedule`)
- Filter matches by tournament and status
- View match details and results
- Sort by date and tournament

### Standings (`pages/standings`)
- View tournament standings by rank
- Display team stats (wins, losses, goals)
- Filter by tournament

### Teams (`pages/teams`)
- List all teams
- Filter by tournament
- View team details and roster

### Match Detail (`pages/match-detail`)
- Full match information
- Goals and cards history
- Match status and venue

### Team Detail (`pages/team-detail`)
- Team information
- Player roster with positions and stats
- Team statistics

## Available Scripts

### Frontend

```bash
npm run dev:weapp      # Development mode for WeChat (watch)
npm run build:weapp    # Build for production (weapp)
npm run build:h5       # Build for web (H5)
npm run dev:h5         # Development mode for web (watch)
```

## Architecture

### Frontend Architecture

- **Pages Layer** (`src/pages/`) - Page components and routing
- **Components Layer** (`src/components/`) - Reusable UI components
- **API Layer** (`src/api/`) - External API client
- **Types** (`src/types/`) - TypeScript type definitions

### Data Flow

```
Pages
  ↓
API Client (football.ts)
  ↓
Backend API Server
  ↓
Database
```

## Deployment

### WeChat Mini Program Submission

1. Ensure all tests pass locally in WeChat DevTools
2. Build for production: `NODE_ENV=production npm run build:weapp`
3. In WeChat DevTools, click "Upload" with your mini program version
4. Go to WeChat Mini Program Backend → Version Management
5. Submit your version for review

### Backend Deployment

Deploy your backend API server to a server or cloud platform that supports Node.js/Express or similar. Ensure:

- All endpoints listed in "API Configuration" are available
- HTTPS is enabled (WeChat requires HTTPS)
- CORS is properly configured for cross-origin requests
- Database is properly set up and migrated

## Troubleshooting

### Build Fails

- Ensure all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (should be v16+)
- Clear npm cache: `npm cache clean --force`

### WeChat DevTools Can't Find Mini Program

- Ensure `frontend/project.config.json` has correct `miniprogramRoot: "dist/"`
- Rebuild: `npm run build:weapp`
- Restart WeChat DevTools

### Network Requests Failing

- Verify API domain is whitelisted in WeChat backend (takes ~5 minutes)
- Check network tab in WeChat DevTools console
- Verify API endpoint is HTTPS
- Verify CORS is enabled on backend
- Check backend API is running and accessible

### Page Not Loading

- Check WeChat DevTools console for errors
- Verify page is registered in `frontend/src/app.config.ts`
- Rebuild project: `npm run build:weapp`

## Development Guidelines

### Code Quality

- Remove `console.log()` statements before deployment
- Run TypeScript type checks: `tsc --noEmit`
- Follow ESLint rules (configured in project)
- Use consistent naming: camelCase for variables, PascalCase for components

### Git Workflow

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and commit: `git commit -m "feat: add new feature"`
3. Follow conventional commits
4. Push and create pull request

## Versioning

Current version: **1.0.0**

Follows [Semantic Versioning](https://semver.org/):
- MAJOR.MINOR.PATCH
- Increment MAJOR for breaking changes
- Increment MINOR for new features
- Increment PATCH for bug fixes

## License

Private project for football match management

## Support

For issues or questions:
1. Check WeChat DevTools console for error messages
2. Review API server logs for backend issues
3. Verify API endpoints are accessible and returning correct data
4. Check network request in WeChat DevTools Network tab
