# GitHub Insights Dashboard

A comprehensive VS Code extension that provides GitHub repository analytics and insights directly inside your editor.

## Features

### Analytics
- Repository overview with stars, forks, issues, and contributors
- Commit activity with visual frequency charts and heatmaps
- Issue & PR tracking with resolution times
- Contributor analysis including bus factor
- Repository health metrics and activity scores

### Interactive Dashboard
- Multi-tab interface for organized metrics
- Interactive charts powered by Chart.js
- Theme integration (light/dark mode)
- Responsive design for different screen sizes

### Security
- GitHub token support with VS Code Secrets API
- Public repository access without authentication
- Token validation and error handling
- Minimal required permissions

### Data Management
- Smart caching with 15-minute TTL
- Rate limit handling
- Offline mode with mock data
- Manual refresh with cache invalidation

### Export Capabilities
- CSV export for data analysis
- HTML reports with charts
- PDF generation via browser
- Configurable export locations

## Installation

### From VS Code Marketplace
1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "GitHub Insights Dashboard"
4. Click Install

### From VSIX File
1. Download the latest `.vsix` file from the `dist/` folder
2. Open VS Code
3. Go to Extensions (Ctrl+Shift+X)
4. Click the "..." menu → "Install from VSIX..."
5. Select the downloaded `.vsix` file

## Quick Start

1. **Open a Git Repository**: Navigate to any folder containing a Git repository
2. **Launch Dashboard**: Press `Ctrl+Shift+P` and run "GitHub Insights: Show Dashboard"
3. **Set Token (Optional)**: For private repositories, run "GitHub Insights: Set GitHub Token"

## GitHub API Rate Limits

### Understanding Rate Limits
GitHub API has strict rate limits to ensure fair usage:
- **Authenticated requests**: 5,000 requests per hour
- **Unauthenticated requests**: 60 requests per hour per IP
- **Search API**: 30 requests per minute for authenticated users

### Rate Limit Headers
The extension displays current rate limit status:
- **Remaining**: Requests left in current window
- **Reset Time**: When the rate limit resets
- **Used**: Requests consumed in current window

### Best Practices
1. **Use Personal Access Token**: Significantly increases rate limits
2. **Enable Caching**: Reduces API calls with 15-minute cache
3. **Avoid Frequent Refreshes**: Wait between manual refreshes
4. **Monitor Usage**: Check rate limit status in dashboard

### Token Permissions
When creating a GitHub token, only select these scopes:
- `public_repo` - Access public repositories
- `repo` - Access private repositories (if needed)
- `read:user` - Read user profile information

## Commands

- `GitHub Insights: Show Dashboard` - Open the main dashboard
- `GitHub Insights: Set GitHub Token` - Configure authentication
- `GitHub Insights: Refresh Insights` - Refresh current data
- `GitHub Insights: Export CSV` - Export data to CSV
- `GitHub Insights: Export HTML` - Generate HTML report

## Configuration

### Settings
- `githubInsights.cacheTTL`: Cache duration in minutes (default: 15)
- `githubInsights.defaultRangeDays`: Default commit range (default: 30)
- `githubInsights.enableCaching`: Enable/disable caching (default: true)

### Workspace Settings
Add to your `.vscode/settings.json`:
```json
{
  "githubInsights.cacheTTL": 30,
  "githubInsights.defaultRangeDays": 90,
  "githubInsights.enableCaching": true
}
```

## Troubleshooting

### Common Issues
1. **"Repository not found"**: Ensure you're in a Git repository folder
2. **"Rate limit exceeded"**: Wait for reset or add a GitHub token
3. **"Charts not loading"**: Check internet connection for Chart.js CDN
4. **"Token invalid"**: Regenerate token with correct permissions

### Debug Mode
Enable debug logging in VS Code:
1. Open Command Palette (Ctrl+Shift+P)
2. Run "Developer: Toggle Developer Tools"
3. Check Console for detailed error messages

## Development

### Prerequisites
- Node.js 16+
- npm or yarn
- VS Code 1.70+

### Setup
```bash
git clone <repository-url>
cd github-insights-dashboard
npm install
npm run compile
```

### Building
```bash
npm run package
```

### Testing
```bash
npm run test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Security

### Data Privacy
- No data is sent to external servers
- GitHub tokens stored locally using VS Code Secrets API
- All API calls go directly to GitHub
- Cached data stored locally in VS Code workspace

### Token Security
- Tokens encrypted by VS Code Secrets API
- Never logged or transmitted
- Can be revoked anytime from GitHub settings
- Minimal required permissions

## Changelog

### v1.0.1
- Fixed chart loading issues
- Improved error handling
- Enhanced caching system
- Added rate limit monitoring

### v1.0.0
- Initial release
- Core dashboard functionality
- Export capabilities
- Theme integration