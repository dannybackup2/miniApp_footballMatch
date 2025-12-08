# Quick Start Guide

This guide will help you quickly get started developing and building the Football Match Management WeChat mini app.

## Prerequisites

- Node.js >= 16.0
- npm or yarn
- WeChat DevTools (for testing and debugging)
- A backend API server deployed (with football endpoints)

## Installation Steps

### 1. Install Dependencies

```bash
cd frontend
npm install
```

Or using yarn:

```bash
cd frontend
yarn install
```

### 2. Configure Backend API

Update the API base URL in `src/api/football.ts`:

```typescript
const API_BASE_URL = 'https://your-api-server.com';
```

### 3. Development Mode

Start the WeChat mini program development build:

```bash
npm run dev:weapp
```

This command will:
- Watch for file changes
- Auto-compile TypeScript and SCSS
- Output to `dist/` directory
- Rebuild on file save

### 4. Using WeChat DevTools

1. Download and install [WeChat DevTools](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

2. Open WeChat DevTools

3. Click "Import Project"
   - **Project Path**: Select `frontend/` directory
   - **AppID**: Your WeChat mini program AppID (from mp.weixin.qq.com)
   - **Project Name**: football-app (or your preferred name)

4. In DevTools:
   - Click the "Compile" button to rebuild
   - Preview in the simulator on the right
   - Check console for errors (press F12 or right-click → Inspect)

## Common Development Tasks

### Run Development Server

```bash
npm run dev:weapp
```

### Build for Production

```bash
NODE_ENV=production npm run build:weapp
```

### Build for Web (H5)

```bash
npm run build:h5
```

### Preview on Web

```bash
npm run dev:h5
```

## Project Structure

```
frontend/
├── src/
│   ├── pages/           # Page components
│   ├── components/      # Reusable components
│   ├── api/            # API client
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript types
│   ├── app.config.ts   # App configuration
│   ├── app.ts          # App entry point
│   └── index.html      # HTML template
├── dist/               # Build output
├── package.json        # Dependencies
└── project.config.json # WeChat config
```

## Available Pages

1. **Home** (`pages/index/`) - Matches and tournaments overview
2. **Schedule** (`pages/schedule/`) - Match schedule with filters
3. **Standings** (`pages/standings/`) - Tournament standings
4. **Teams** (`pages/teams/`) - Teams list
5. **Match Detail** (`pages/match-detail/`) - Individual match details
6. **Team Detail** (`pages/team-detail/`) - Team roster and details

## API Configuration

### Setting Up Backend

Ensure your backend API server has these endpoints:

```
GET    /api/tournaments              - List tournaments
GET    /api/tournaments/:id          - Get tournament
GET    /api/teams                    - List teams
GET    /api/teams/:id                - Get team with players
GET    /api/matches                  - List matches
GET    /api/matches/:id              - Get match details
GET    /api/standings                - List standings
GET    /api/tournaments/:id/standings - Get tournament standings
```

### Updating API Base URL

In `src/api/football.ts`, update the `API_BASE_URL` constant:

```typescript
const API_BASE_URL = 'https://api.example.com';
```

Or make it configurable via environment variables:

```typescript
const API_BASE_URL = process.env.API_BASE_URL || 'https://api.example.com';
```

## Testing in DevTools

1. **Compile**: Click "Compile" button in DevTools
2. **Navigate**: Use the left panel to navigate between pages
3. **Console**: Press F12 to open console and check for errors
4. **Network**: Check the Network tab for API calls
5. **Storage**: Check LocalStorage/SessionStorage in DevTools

## Common Issues

### Build Fails

**Problem**: `npm run build:weapp` fails

**Solution**:
```bash
npm install  # Reinstall dependencies
npm cache clean --force
npm run build:weapp
```

### API Calls Return 404

**Problem**: Network errors when loading data

**Solutions**:
1. Verify API_BASE_URL is correct in `src/api/football.ts`
2. Check backend server is running
3. Verify API endpoints exist
4. Check WeChat DevTools console for errors

### WeChat DevTools Can't Find Project

**Problem**: "Invalid project path" error

**Solution**:
1. Ensure you select the `frontend/` directory (not the root)
2. Build first: `npm run build:weapp`
3. Restart WeChat DevTools

### TypeScript Errors

**Problem**: Compilation fails with type errors

**Solution**:
```bash
tsc --noEmit          # Check for errors
npm install           # Reinstall if needed
npm run build:weapp   # Rebuild
```

## Next Steps

1. Update `project.config.json` with your AppID
2. Deploy your backend API
3. Configure API domain whitelist in WeChat backend
4. Test all pages in WeChat DevTools
5. Build for production
6. Submit to WeChat for review

## Additional Resources

- [Taro Documentation](https://taro-docs.jd.com/)
- [WeChat Mini App Docs](https://developers.weixin.qq.com/miniprogram/dev/framework/)
- [WeChat DevTools Guide](https://developers.weixin.qq.com/miniprogram/dev/devtools/devtools.html)
- See [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
- See [MIGRATION_CHECKLIST.md](MIGRATION_CHECKLIST.md) for release checklist

---

**Last Updated**: 2024-12-08
