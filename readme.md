# GitHub Insights Dashboard

[![Version](https://img.shields.io/badge/version-1.0.1-blue.svg)](https://marketplace.visualstudio.com/items?itemName=github-insights.dashboard)
[![Downloads](https://img.shields.io/badge/downloads-1k+-green.svg)](https://marketplace.visualstudio.com/items?itemName=github-insights.dashboard)
[![Rating](https://img.shields.io/badge/rating-4.5%2F5-yellow.svg)](https://marketplace.visualstudio.com/items?itemName=github-insights.dashboard)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

> **Transform your GitHub repositories into actionable insights** with comprehensive analytics, beautiful visualizations, and professional reports—all within VS Code.

## 📸 Screenshots

### Dashboard Overview
![Dashboard Overview](screenshots/dashboard-overview.png)
*Main dashboard showing repository information and key metrics*

### Commit Analytics
![Commit Analytics](screenshots/commit-analytics.png)
*Detailed commit activity charts and frequency analysis*

### Contributors View
![Contributors View](screenshots/contributors-view.png)
*Top contributors with contribution counts and activity patterns*

### Issues & Pull Requests
![Issues & PRs](screenshots/issues-prs.png)
*Issue and PR statistics with resolution time analysis*

### Analytics Dashboard
![Analytics Dashboard](screenshots/analytics-dashboard.png)
*Repository health score and community engagement metrics*

### Sample Report
📄 [View Sample PDF Report](screenshots/github-insights-report.pdf) - Professional HTML/PDF export with interactive charts

## 🚀 Features

### 📊 **Comprehensive Analytics**

- **Repository Metrics**: Stars, forks, issues, contributors, and commit activity
- **Activity Heatmaps**: GitHub-style contribution patterns
- **Contributor Analysis**: Top contributors with detailed statistics
- **Issue & PR Tracking**: Resolution times and merge rates
- **Health Scoring**: Automated repository health assessment

### 📈 **Interactive Visualizations**

- **Chart.js Integration**: Professional charts and graphs
- **Real-time Data**: Live updates from GitHub API
- **Responsive Design**: Adapts to any screen size
- **Theme Integration**: Seamless light/dark mode support

### 📋 **Export & Reporting**

- **HTML Reports**: Professional, standalone reports with interactive charts
- **CSV Export**: Raw data for spreadsheet analysis
- **JSON Export**: Structured data for further processing
- **Print-friendly**: Optimized for documentation and presentations

### 🔐 **Security & Performance**

- **Secure Authentication**: GitHub tokens stored using VS Code Secrets API
- **Smart Caching**: 15-minute TTL to reduce API calls
- **Rate Limit Handling**: Automatic retry and user notifications
- **Local Processing**: All data processing happens on your machine

## 🎯 Quick Start

### 1. Install the Extension

```bash
# From VS Code Marketplace
# Search for "GitHub Insights Dashboard" and click Install

# Or install from VSIX
code --install-extension github-insights-dashboard-1.0.1.vsix
```

### 2. Open a Repository

```bash
# Open any GitHub repository in VS Code
git clone https://github.com/your-username/your-repo.git
code your-repo
```

### 3. Launch Dashboard

```bash
# Press Ctrl+Shift+P (Cmd+Shift+P on Mac)
# Type: "GitHub Insights: Show Dashboard"
# Press Enter
```

### 4. Set Up Authentication (Optional)

```bash
# For private repos or higher rate limits
# Press Ctrl+Shift+P
# Type: "GitHub Insights: Set GitHub Token"
# Enter your GitHub Personal Access Token
```

## 🔧 Configuration

### Settings

Access via `File > Preferences > Settings > Extensions > GitHub Insights`:

| Setting                           | Description           | Default          | Range    |
| --------------------------------- | --------------------- | ---------------- | -------- |
| `githubInsights.defaultRangeDays` | Commit analysis range | 30               | 7-365    |
| `githubInsights.exportFolder`     | Export location       | workspace folder | any path |
| `githubInsights.cacheTTLMinutes`  | Cache duration        | 15               | 1-1440   |

### Commands

| Command                             | Description              | Shortcut |
| ----------------------------------- | ------------------------ | -------- |
| `GitHub Insights: Show Dashboard`   | Open main dashboard      | -        |
| `GitHub Insights: Set GitHub Token` | Configure authentication | -        |
| `GitHub Insights: Refresh Insights` | Refresh current data     | -        |
| `GitHub Insights: Clear Cache`      | Clear cached data        | -        |
| `GitHub Insights: Export CSV`       | Export data to CSV       | -        |
| `GitHub Insights: Export HTML`      | Generate HTML report     | -        |

## 📱 Dashboard Sections

### 🏠 Overview
![Dashboard Overview](screenshots/dashboard-overview.png)
- Repository information and key statistics
- Activity score and health indicators
- Quick metrics and status overview

### 📈 Commits
![Commit Analytics](screenshots/commit-analytics.png)
- Daily commit activity charts
- Commit frequency analysis
- Activity patterns and trends

### 👥 Contributors
![Contributors View](screenshots/contributors-view.png)
- Top contributors with contribution counts
- Bus factor analysis
- Contributor activity patterns

### 🐛 Issues & PRs
![Issues & PRs](screenshots/issues-prs.png)
- Open/closed issue statistics
- Pull request metrics and merge rates
- Resolution time analysis

### 📊 Analytics
![Analytics Dashboard](screenshots/analytics-dashboard.png)
- Repository health score
- Community engagement metrics
- Trend analysis and insights

## 🔐 Authentication

### GitHub Personal Access Token

**Required for:**

- Private repositories
- Higher rate limits (5,000 vs 60 requests/hour)
- Better API access

**Token Permissions:**

- `public_repo`: Read access to public repositories
- `repo`: Read access to private repositories (optional)
- `read:user`: Read user profile information

**Security:**

- Tokens stored using VS Code's encrypted SecretStorage API
- Never shared or transmitted to external services
- Can be cleared anytime via Command Palette

### Creating a Token

1. Go to [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens)
2. Click "Generate new token (classic)"
3. Select scopes: `public_repo` (and `repo` for private repos)
4. Copy the generated token
5. Run "GitHub Insights: Set GitHub Token" in VS Code

## 📊 API Rate Limits

| Authentication  | Rate Limit          | Reset Time |
| --------------- | ------------------- | ---------- |
| Unauthenticated | 60 requests/hour    | 1 hour     |
| Authenticated   | 5,000 requests/hour | 1 hour     |

**Recommendations:**

- Use a Personal Access Token for better limits
- Enable caching (default: 15 minutes) to reduce API calls
- Avoid frequent refreshes to stay within limits

## 🛠️ Troubleshooting

### Common Issues

**"No GitHub repository detected"**

- Ensure you're in a Git repository folder
- Check that `.git/config` contains GitHub remote
- Verify the remote URL points to GitHub

**"Rate limit exceeded"**

- Wait for rate limit to reset (1 hour)
- Set up a Personal Access Token for higher limits
- Enable caching to reduce API calls

**"Failed to load dashboard"**

- Check internet connection
- Verify repository is accessible
- Try refreshing the dashboard
- Check VS Code Developer Console for errors

**"Charts not loading"**

- Ensure Chart.js CDN is accessible
- Check firewall settings
- Try refreshing the page

### Getting Help

1. Check the [Issues](https://github.com/github-insights/github-insights-dashboard/issues) page
2. Review the troubleshooting section above
3. Ensure you're using the latest version
4. Check VS Code Developer Console for error messages

## 🔒 Security & Privacy

- **Local Processing**: All data processing happens on your machine
- **No External Services**: Only communicates with GitHub API
- **Encrypted Storage**: Tokens stored using OS credential store
- **No Analytics**: No usage tracking or telemetry
- **HTTPS Only**: All API requests use secure connections
- **Open Source**: Full source code available for review

## 📋 Requirements

- **VS Code**: 1.104.0 or higher
- **Node.js**: 16.0.0 or higher (for development)
- **Git**: Required for repository detection
- **Internet**: Required for GitHub API access

## 🚀 Development

### Building from Source

```bash
# Clone the repository
git clone https://github.com/github-insights/github-insights-dashboard.git
cd github-insights-dashboard

# Install dependencies
npm install

# Build the extension
npm run build

# Package the extension
npm run package
```

### Testing

```bash
# Run tests
npm test

# Test in VS Code
npm run test-extension

# Lint code
npm run lint

# Format code
npm run format
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Chart.js** for beautiful visualizations
- **VS Code** for the amazing extension platform
- **GitHub** for the comprehensive API
- **Open Source Community** for inspiration and feedback

---

**Made with ❤️ for the developer community**

[![GitHub](https://img.shields.io/badge/GitHub-github--insights--dashboard-blue?logo=github)](https://github.com/github-insights/github-insights-dashboard)
[![VS Code Marketplace](https://img.shields.io/badge/VS%20Code-Marketplace-blue?logo=visual-studio-code)](https://marketplace.visualstudio.com/items?itemName=github-insights.dashboard)
[![Twitter](https://img.shields.io/badge/Twitter-@githubinsights-blue?logo=twitter)](https://twitter.com/githubinsights)
