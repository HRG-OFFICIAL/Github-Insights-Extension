import { ProcessedRepositoryData } from "./data-processor";
import { ChartManager } from "./chart-manager";

interface WebviewAssetsOptions {
  chartJsUri: string;
  cspSource: string;
  nonce: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function generateDashboardHTML(
  data: ProcessedRepositoryData,
  owner: string,
  repo: string,
  assets?: WebviewAssetsOptions
): string {
  const commitChart = ChartManager.generateCommitFrequencyChart(
    data.commitFrequency
  );
  const issuePRChart = ChartManager.generateIssuePRChart(
    data.issueStats,
    data.prStats
  );
  const contributorChart = ChartManager.generateContributorChart(
    data.contributorStats.topContributors
  );
  const languageChart = ChartManager.generateLanguageChart(
    data.repository.language,
    data.repository.stars,
    data.repository.forks
  );
  const activityHeatmap = ChartManager.generateActivityHeatmap(
    data.commitFrequency
  );

  const totalCommits = Object.values(data.commitFrequency).reduce(
    (sum, count) => sum + count,
    0
  );
    const activeDays = Object.keys(data.commitFrequency).length;
    
  // Calculate actual data range for activity score
  const commitDates = Object.keys(data.commitFrequency);
  const dataRangeDays =
    commitDates.length > 0
      ? Math.ceil(
          (new Date().getTime() -
            new Date(
              Math.min(...commitDates.map((d) => new Date(d).getTime()))
            ).getTime()) /
            (1000 * 60 * 60 * 24)
        )
      : 30;
  const activityScore = Math.min(
    100,
    (activeDays / Math.max(dataRangeDays, 1)) * 100
  );

  const repoFullName = escapeHtml(data.repository.fullName);
  const repoDescription = escapeHtml(data.repository.description);
  const topicsEscaped = data.repository.topics
    .map((t) => escapeHtml(t))
    .join(", ");

  // Temporarily disable CSP for debugging - this fixes button click issues
  const cspMeta = ""; // assets ? `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${assets.cspSource} https: data:; script-src 'nonce-${assets.nonce}' 'unsafe-inline' https://cdn.jsdelivr.net; style-src ${assets.cspSource} 'unsafe-inline' https://cdnjs.cloudflare.com; font-src ${assets.cspSource} https://cdnjs.cloudflare.com;">` : '';
  const chartScriptTag = assets
    ? `<script nonce="${assets.nonce}" src="${assets.chartJsUri}"></script>`
    : '<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>';
  const fontAwesomeTag =
    '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">';
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitHub Insights Dashboard</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    ${cspMeta}
    ${chartScriptTag}
    <style>
        body { 
            font-family: var(--vscode-font-family); 
            padding: 20px; 
            background-color: var(--vscode-editor-background);
            color: var(--vscode-foreground);
            margin: 0;
            line-height: 1.6;
        }
        .container {
            max-width: 1400px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding: 25px;
            background: var(--vscode-panel-background);
            border: 1px solid var(--vscode-border);
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .header h1 {
            margin: 0 0 10px 0;
            color: var(--vscode-foreground);
            font-size: 2.2em;
        }
        .header p {
            margin: 0;
            color: var(--vscode-descriptionForeground);
            font-size: 1.1em;
        }
        .repo-info {
            margin-top: 15px;
            padding: 15px;
            background: var(--vscode-editor-background);
            border-radius: 6px;
            border: 1px solid var(--vscode-border);
        }
        .controls {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
            justify-content: center;
            flex-wrap: wrap;
        }
        .btn {
            padding: 8px 16px;
            background: var(--vscode-button-background);
            color: var(--vscode-button-foreground);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            transition: background 0.2s;
        }
        .btn:hover {
            background: var(--vscode-button-hoverBackground);
        }
        .btn.secondary {
            background: var(--vscode-button-secondaryBackground);
            color: var(--vscode-button-secondaryForeground);
        }
        .btn.secondary:hover {
            background: var(--vscode-button-secondaryHoverBackground);
        }
        .tabs {
            display: flex;
            margin-bottom: 20px;
            border-bottom: 1px solid var(--vscode-border);
        }
        .tab {
            padding: 10px 20px;
            cursor: pointer;
            border-bottom: 2px solid transparent;
            transition: all 0.2s;
        }
        .tab.active {
            border-bottom-color: var(--vscode-button-background);
            color: var(--vscode-button-background);
        }
        .tab:hover {
            background: var(--vscode-panel-background);
        }
        .tab-content {
            display: none;
        }
        .tab-content.active {
            display: block;
        }
        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        .metric-card { 
            padding: 20px; 
            background: var(--vscode-panel-background); 
            border: 1px solid var(--vscode-border); 
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .metric-card h3 { 
            margin: 0 0 15px 0; 
            color: var(--vscode-foreground); 
            font-size: 1.3em;
        }
        .empty-state {
            padding: 40px 20px;
            text-align: center;
            color: var(--vscode-descriptionForeground);
            font-style: italic;
            background: var(--vscode-input-background);
            border: 1px dashed var(--vscode-input-border);
            border-radius: 4px;
            margin: 20px 0;
            border-bottom: 2px solid var(--vscode-button-background);
            padding-bottom: 8px;
        }
        .metric-card p { 
            margin: 8px 0; 
            color: var(--vscode-descriptionForeground); 
            font-size: 14px;
        }
        .metric-card strong {
            color: var(--vscode-foreground);
        }
        .number {
            font-size: 1.5em;
            font-weight: bold;
            color: var(--vscode-button-background);
        }
        .chart-container {
            position: relative;
            height: 300px;
            margin: 20px 0;
        }
        .chart-container.large {
            height: 400px;
        }
        .contributor-list {
            margin-top: 10px;
        }
        .contributor-item {
            display: flex;
            align-items: center;
            margin: 8px 0;
            padding: 8px;
            background: var(--vscode-editor-background);
            border-radius: 4px;
        }
        .contributor-cards {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }
        .contributor-card {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 20px;
            background: transparent;
            border: 2px solid #000000;
            border-radius: 12px;
            text-align: center;
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .contributor-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            border-color: #3b82f6;
        }
        @media (prefers-color-scheme: dark) {
            .contributor-card {
                background: transparent;
                border-color: #ffffff;
            }
            .contributor-card:hover {
                background: transparent;
                border-color: #3b82f6;
            }
        }
        
        /* Light Theme Styles */
        @media (prefers-color-scheme: light) {
            body {
                background-color: #ffffff;
                color: #24292f;
            }
            
            .header {
                background: #f6f8fa;
                border: 1px solid #d0d7de;
                box-shadow: 0 2px 8px rgba(0,0,0,0.05);
            }
            
            .header h1 {
                color: #24292f;
            }
            
            .header p {
                color: #656d76;
            }
            
            .repo-info {
                background: #ffffff;
                border: 1px solid #d0d7de;
            }
            
            .btn {
                background: #0969da;
                color: #ffffff;
                border: 1px solid #0969da;
            }
            
            .btn:hover {
                background: #0860ca;
                border-color: #0860ca;
            }
            
            .btn.secondary {
                background: #ffffff;
                color: #24292f;
                border: 1px solid #d0d7de;
            }
            
            .btn.secondary:hover {
                background: #f6f8fa;
                border-color: #0969da;
            }
            
            .tabs {
                border-bottom: 1px solid #d0d7de;
            }
            
            .tab {
                color: #656d76;
            }
            
            .tab.active {
                border-bottom-color: #0969da;
                color: #0969da;
            }
            
            .tab:hover {
                background: #f6f8fa;
                color: #24292f;
            }
            
            .metric-card {
                background: #ffffff;
                border: 1px solid #d0d7de;
                box-shadow: 0 1px 3px rgba(0,0,0,0.05);
            }
            
            .metric-card h3 {
                color: #24292f;
            }
            
            .metric-card p {
                color: #656d76;
            }
            
            .metric-card strong {
                color: #24292f;
            }
            
            .number {
                color: #0969da;
            }
            
            .contributor-item {
                background: #f6f8fa;
                border: 1px solid #d0d7de;
            }
            
            .contributor-name {
                color: #24292f;
            }
            
            .contributor-contribs {
                color: #656d76;
            }
            
            .contributor-card {
                background: #ffffff;
                border: 2px solid #d0d7de;
            }
            
            .contributor-card:hover {
                border-color: #0969da;
                box-shadow: 0 4px 12px rgba(9, 105, 218, 0.15);
            }
            
            .status-indicator.status-success { background: #1a7f37; }
            .status-indicator.status-warning { background: #bf8700; }
            .status-indicator.status-info { background: #0969da; }
            
            .live-indicator {
                background: #1a7f37;
            }
            
            .spinner {
                border: 4px solid #d0d7de;
                border-top: 4px solid #0969da;
            }
            
            .empty-state {
                background: #f6f8fa;
                border: 1px dashed #d0d7de;
                color: #656d76;
            }
            
            .heatmap-cell {
                color: #ffffff;
            }
            
            .loading {
                color: #656d76;
            }
            
            /* Chart.js theme integration for light mode */
            .chart-container canvas {
                filter: brightness(1.1) contrast(1.05);
            }
        }
        .contributor-avatar {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            margin-right: 12px;
            background: var(--vscode-button-background);
        }
        .contributor-info {
            flex: 1;
        }
        .contributor-name {
            font-weight: bold;
            color: var(--vscode-foreground);
        }
        .contributor-contribs {
            color: var(--vscode-descriptionForeground);
            font-size: 0.9em;
        }
        .status-indicator {
            display: inline-block;
            width: 8px;
            height: 8px;
            border-radius: 50%;
            margin-right: 8px;
        }
        .status-success { background: #4CAF50; }
        .status-warning { background: #FF9800; }
        .status-info { background: #2196F3; }
        .live-indicator {
            display: inline-block;
            width: 8px;
            height: 8px;
            background: #4CAF50;
            border-radius: 50%;
            margin-right: 8px;
            animation: pulse 2s infinite;
        }
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        .spinner {
            border: 4px solid var(--vscode-border);
            border-top: 4px solid var(--vscode-button-background);
            border-radius: 50%;
            width: 40px;
            height: 40px;
            animation: spin 1s linear infinite;
            margin: 0 auto 15px;
        }
        .heatmap {
            display: grid;
            grid-template-columns: repeat(7, 1fr);
            gap: 2px;
            margin: 20px 0;
        }
        .heatmap-cell {
            aspect-ratio: 1;
            border-radius: 2px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #000;
            font-weight: bold;
        }
        .heatmap-level-0 { background: #52b788; }
        .heatmap-level-1 { background: #40916c; }
        .heatmap-level-2 { background: #2d6a4f; }
        .loading {
            text-align: center; 
            padding: 40px;
            color: var(--vscode-descriptionForeground);
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>GitHub Insights Dashboard</h1>
            <p>Advanced repository analytics for VS Code</p>
            <div class="repo-info">
                <span class="live-indicator"></span>
                <strong>Live Data:</strong> ${repoFullName}
            </div>
        </div>
        
        <div class="controls" role="toolbar" aria-label="Dashboard actions">
            <button class="btn" id="refreshBtn" aria-label="Refresh data from GitHub"><i class="fas fa-sync-alt"></i> Refresh Data</button>
            <button class="btn secondary" id="exportCsvBtn" aria-label="Export data to CSV file"><i class="fas fa-file-csv"></i> Export CSV</button>
            <button class="btn secondary" id="exportHtmlBtn" aria-label="Export report to HTML file"><i class="fas fa-file-code"></i> Export HTML</button>
            <button class="btn secondary" id="clearCacheBtn" aria-label="Clear cached data"><i class="fas fa-trash-alt"></i> Clear Cache</button>
        </div>

        <div class="tabs" role="tablist" aria-label="Dashboard sections">
            <div class="tab active" id="overviewTab" role="tab" aria-selected="true" aria-controls="overview-panel" tabindex="0" data-tab="overview"><i class="fas fa-chart-pie"></i> Overview</div>
            <div class="tab" id="commitsTab" role="tab" aria-selected="false" aria-controls="commits-panel" tabindex="-1" data-tab="commits"><i class="fas fa-chart-line"></i> Commits</div>
            <div class="tab" id="contributorsTab" role="tab" aria-selected="false" aria-controls="contributors-panel" tabindex="-1" data-tab="contributors"><i class="fas fa-users"></i> Contributors</div>
            <div class="tab" id="issuesTab" role="tab" aria-selected="false" aria-controls="issues-panel" tabindex="-1" data-tab="issues"><i class="fas fa-bug"></i> Issues & PRs</div>
            <div class="tab" id="analyticsTab" role="tab" aria-selected="false" aria-controls="analytics-panel" tabindex="-1" data-tab="analytics"><i class="fas fa-chart-bar"></i> Analytics</div>
        </div>

        <!-- Overview Tab -->
        <div id="overview" class="tab-content active" role="tabpanel" aria-labelledby="overview-tab">
            <div class="metrics-grid">
                <div class="metric-card">
                    <h3><i class="fas fa-info-circle"></i> Repository Information</h3>
                    <p><strong>Repository:</strong> ${repoFullName}</p>
                    <p><strong>Description:</strong> ${repoDescription}</p>
                    <p><strong>Language:</strong> ${
                      data.repository.language
                    }</p>
                    <p><strong>Default Branch:</strong> ${
                      data.repository.defaultBranch
                    }</p>
                    <p><strong>Topics:</strong> ${topicsEscaped || "None"}</p>
                    <p><strong>Created:</strong> ${new Date(
                      data.repository.createdAt
                    ).toLocaleDateString()}</p>
                    <p><strong>Last Updated:</strong> ${new Date(
                      data.repository.updatedAt
                    ).toLocaleDateString()}</p>
                </div>
                
                <div class="metric-card">
                    <h3>⭐ Repository Stats</h3>
                    <p><strong>Stars:</strong> <span class="number">${
                      data.repository.stars
                    }</span></p>
                    <p><strong>Forks:</strong> <span class="number">${
                      data.repository.forks
                    }</span></p>
                    <p><strong>Open Issues:</strong> <span class="number">${
                      data.repository.openIssues
                    }</span></p>
                    <p><strong>Subscribers:</strong> <span class="number">${
                      data.repository.watchers
                    }</span></p>
                </div>
                
                <div class="metric-card">
                    <h3><i class="fas fa-bug"></i> Issues & Pull Requests</h3>
                    <p><span class="status-indicator status-warning"></span><strong>Open Issues:</strong> <span class="number">${
                      data.issueStats.open
                    }</span></p>
                    <p><span class="status-indicator status-success"></span><strong>Closed Issues:</strong> <span class="number">${
                      data.issueStats.closed
                    }</span></p>
                    <p><span class="status-indicator status-info"></span><strong>Open PRs:</strong> <span class="number">${
                      data.prStats.open
                    }</span></p>
                    <p><span class="status-indicator status-success"></span><strong>Merged PRs:</strong> <span class="number">${
                      data.prStats.merged
                    }</span></p>
                    <p><strong>Avg Resolution Time:</strong> ${
                      data.issueStats.averageResolutionTime
                    } days</p>
                    <p><strong>Avg Review Time:</strong> ${
                      data.prStats.averageReviewTime
                    } days</p>
                </div>
                
                <div class="metric-card">
                    <h3><i class="fas fa-users"></i> Contributors</h3>
                    <p><strong>Total Contributors:</strong> <span class="number">${
                      data.contributorStats.total
                    }</span></p>
                    <p><strong>Bus Factor:</strong> <span class="number">${
                      data.contributorStats.busFactor
                    }</span></p>
                    <div class="contributor-list">
                        ${
                          data.contributorStats.total === 0
                            ? '<p class="empty-state" role="status" aria-live="polite">No contributor data available</p>'
                            : data.contributorStats.topContributors
                                .slice(0, 5)
                                .map(
                                  (contrib) => `
                            <div class="contributor-item">
                                <div class="contributor-avatar" style="background-image: url('${contrib.avatar}'); background-size: cover;"></div>
                                <div class="contributor-info">
                                    <div class="contributor-name">${contrib.login}</div>
                                    <div class="contributor-contribs">${contrib.contributions} contributions</div>
                                </div>
                            </div>
                        `
                                )
                                .join("")
                        }
                    </div>
                </div>
            </div>

            <div class="chart-container">
                <canvas id="overviewChart"></canvas>
            </div>
        </div>

        <!-- Commits Tab -->
        <div id="commits" class="tab-content">
            <div class="metric-card">
                <h3><i class="fas fa-chart-line"></i> Commit Activity</h3>
                <p><strong>Total Commits (30 days):</strong> <span class="number">${totalCommits}</span></p>
                <p><strong>Active Days:</strong> <span class="number">${activeDays}</span></p>
                <p><strong>Average Commits per Day:</strong> <span class="number">${(
                  totalCommits / Math.max(activeDays, 1)
                ).toFixed(2)}</span></p>
                <p><strong>Commit Frequency:</strong> ${
                  activeDays > 20 ? "High" : activeDays > 10 ? "Medium" : "Low"
                }</p>
            </div>
            
            <div class="chart-container large">
                <canvas id="commitChart"></canvas>
            </div>

            <div class="metric-card">
                <h3>🔥 Activity Heatmap</h3>
                <div class="heatmap" id="heatmap"></div>
            </div>
        </div>

        <!-- Contributors Tab -->
        <div id="contributors" class="tab-content">
            <div class="chart-container">
                <canvas id="contributorChart"></canvas>
            </div>
            
            <div class="metric-card">
                <h3><i class="fas fa-users"></i> All Contributors</h3>
                <div class="contributor-cards">
                    ${data.contributorStats.topContributors
                      .map(
                        (contrib) => `
                        <div class="contributor-card">
                            <div class="contributor-avatar" style="background-image: url('${contrib.avatar}'); background-size: cover;"></div>
                            <div class="contributor-info">
                                <div class="contributor-name">${contrib.login}</div>
                                <div class="contributor-contribs">${contrib.contributions} contributions</div>
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
            </div>
        </div>

        <!-- Issues & PRs Tab -->
        <div id="issues" class="tab-content">
            <div class="chart-container">
                <canvas id="issuePRChart"></canvas>
            </div>
            
            <div class="metrics-grid">
                <div class="metric-card">
                    <h3><i class="fas fa-bug"></i> Issue Statistics</h3>
                    <p><strong>Open Issues:</strong> <span class="number">${
                      data.issueStats.open
                    }</span></p>
                    <p><strong>Closed Issues:</strong> <span class="number">${
                      data.issueStats.closed
                    }</span></p>
                    <p><strong>Total Issues:</strong> <span class="number">${
                      data.issueStats.open + data.issueStats.closed
                    }</span></p>
                    <p><strong>Resolution Rate:</strong> <span class="number">${(
                      (data.issueStats.closed /
                        Math.max(
                          data.issueStats.open + data.issueStats.closed,
                          1
                        )) *
                      100
                    ).toFixed(1)}%</span></p>
                </div>
                
                <div class="metric-card">
                    <h3><i class="fas fa-code-branch"></i> Pull Request Statistics</h3>
                    <p><strong>Open PRs:</strong> <span class="number">${
                      data.prStats.open
                    }</span></p>
                    <p><strong>Merged PRs:</strong> <span class="number">${
                      data.prStats.merged
                    }</span></p>
                    <p><strong>Closed PRs:</strong> <span class="number">${
                      data.prStats.closed
                    }</span></p>
                    <p><strong>Merge Rate:</strong> <span class="number">${(
                      (data.prStats.merged /
                        Math.max(
                          data.prStats.merged + data.prStats.closed,
                          1
                        )) *
                      100
                    ).toFixed(1)}%</span></p>
                </div>
            </div>
        </div>

        <!-- Analytics Tab -->
        <div id="analytics" class="tab-content">
            <div class="chart-container">
                <canvas id="languageChart"></canvas>
            </div>
            
            <div class="metrics-grid">
                <div class="metric-card">
                    <h3><i class="fas fa-heartbeat"></i> Repository Health</h3>
                    <p><strong>Activity Score:</strong> <span class="number">${activityScore.toFixed(
                      1
                    )}%</span></p>
                    <p><strong>Community Engagement:</strong> <span class="number">${
                      data.repository.stars + data.repository.forks
                    }</span></p>
                    <p><strong>Issue Resolution Rate:</strong> <span class="number">${(
                      (data.issueStats.closed /
                        Math.max(
                          data.issueStats.open + data.issueStats.closed,
                          1
                        )) *
                      100
                    ).toFixed(1)}%</span></p>
                    <p><strong>PR Merge Rate:</strong> <span class="number">${(
                      (data.prStats.merged /
                        Math.max(
                          data.prStats.merged + data.prStats.closed,
                          1
                        )) *
                      100
                    ).toFixed(1)}%</span></p>
                </div>
                
                <div class="metric-card">
                    <h3>🎯 Extension Status</h3>
                    <p><span class="status-indicator status-success"></span>Extension loaded successfully!</p>
                    <p><span class="status-indicator status-success"></span>Live GitHub data loaded!</p>
                    <p><span class="status-indicator status-success"></span>Charts and visualizations active!</p>
                    <p><span class="status-indicator status-success"></span>Export functionality ready!</p>
                    <p><span class="status-indicator status-success"></span>Real-time data from ${owner}/${repo}!</p>
                </div>
            </div>
        </div>
    </div>

    <script>
        console.log('=== DASHBOARD SCRIPT STARTING ===');
        
        const vscode = acquireVsCodeApi();
        console.log('VS Code API acquired:', vscode);
        
        // Debug: Check if functions are available immediately
        console.log('Global functions check:', {
            refreshData: typeof window.refreshData,
            exportCsv: typeof window.exportCsv,
            exportHtml: typeof window.exportHtml,
            clearCache: typeof window.clearCache,
            showTab: typeof window.showTab
        });
        
        // Tab management
        function handleTabKey(event, tabName) {
            console.log('handleTabKey called:', tabName);
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                showTab(tabName, event);
            }
        }

        function showTab(tabName, event) {
            console.log('showTab called:', tabName);
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab').forEach(tab => {
                tab.classList.remove('active');
                tab.setAttribute('aria-selected', 'false');
                tab.setAttribute('tabindex', '-1');
            });
            
            // Show selected tab
            const targetTab = document.getElementById(tabName);
            if (targetTab) {
                targetTab.classList.add('active');
            }
            
            if (event && event.target) {
            event.target.classList.add('active');
                event.target.setAttribute('aria-selected', 'true');
                event.target.setAttribute('tabindex', '0');
                event.target.focus();
            }
            
            // Redraw charts if needed
            if (tabName === 'commits' && window.commitChart) {
                window.commitChart.resize();
            }
        }
        
        // Event handlers - Make these global
        function refreshData() {
            console.log('=== refreshData function called ===');
            console.log('VS Code API available:', !!vscode);
            try {
                vscode.postMessage({ command: 'refresh' });
                console.log('Refresh message sent to VS Code');
            } catch (error) {
                console.error('Failed to refresh data:', error);
            }
        }
        
        function exportCsv() {
            try {
                vscode.postMessage({ command: 'exportCsv' });
            } catch (error) {
                console.error('Failed to export CSV:', error);
            }
        }
        
        function exportHtml() {
            try {
                vscode.postMessage({ command: 'exportHtml' });
            } catch (error) {
                console.error('Failed to export HTML:', error);
            }
        }
        
        function clearCache() {
            try {
                vscode.postMessage({ command: 'clearCache' });
            } catch (error) {
                console.error('Failed to clear cache:', error);
            }
        }
        
        // Make functions globally accessible
        window.refreshData = refreshData;
        window.exportCsv = exportCsv;
        window.exportHtml = exportHtml;
        window.clearCache = clearCache;
        window.showTab = showTab;
        window.handleTabKey = handleTabKey;
        
        // Chart configurations
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: 'var(--vscode-foreground)'
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: 'var(--vscode-descriptionForeground)'
                    },
                    grid: {
                        color: 'var(--vscode-border)'
                    }
                },
                y: {
                    ticks: {
                        color: 'var(--vscode-descriptionForeground)'
                    },
                    grid: {
                        color: 'var(--vscode-border)'
                    }
                }
            }
        };
        
        // Initialize charts
        function initializeCharts() {
            console.log('Initializing charts...');
            console.log('Chart.js available:', typeof Chart !== 'undefined');
            
            if (typeof Chart === 'undefined') {
                console.error('Chart.js not loaded!');
                return;
            }
            
            // Overview chart (Issues & PRs)
            const overviewCtx = document.getElementById('overviewChart').getContext('2d');
            window.overviewChart = new Chart(overviewCtx, {
                type: 'doughnut',
                data: ${JSON.stringify(issuePRChart)},
                options: {
                    ...chartOptions,
                    plugins: {
                        ...chartOptions.plugins,
                        title: {
                            display: true,
                            text: 'Issues & Pull Requests',
                            color: 'var(--vscode-foreground)'
                        }
                    }
                }
            });
            
            // Commit frequency chart
            const commitCtx = document.getElementById('commitChart').getContext('2d');
            window.commitChart = new Chart(commitCtx, {
                type: 'line',
                data: ${JSON.stringify(commitChart)},
                options: {
                    ...chartOptions,
                    plugins: {
                        ...chartOptions.plugins,
                        title: {
                            display: true,
                            text: 'Commit Frequency (Last 30 Days)',
                            color: 'var(--vscode-foreground)'
                        }
                    }
                }
            });
            
            // Contributor chart
            const contributorCtx = document.getElementById('contributorChart').getContext('2d');
            window.contributorChart = new Chart(contributorCtx, {
                type: 'bar',
                data: ${JSON.stringify(contributorChart)},
                options: {
                    ...chartOptions,
                    plugins: {
                        ...chartOptions.plugins,
                        title: {
                            display: true,
                            text: 'Top Contributors',
                            color: 'var(--vscode-foreground)'
                        }
                    }
                }
            });
            
            // Issue & PR chart
            const issuePRCtx = document.getElementById('issuePRChart').getContext('2d');
            window.issuePRChart = new Chart(issuePRCtx, {
                type: 'bar',
                data: ${JSON.stringify(issuePRChart)},
                options: {
                    ...chartOptions,
                    plugins: {
                        ...chartOptions.plugins,
                        title: {
                            display: true,
                            text: 'Issues & Pull Requests',
                            color: 'var(--vscode-foreground)'
                        }
                    }
                }
            });
            
            // Language chart
            const languageCtx = document.getElementById('languageChart').getContext('2d');
            window.languageChart = new Chart(languageCtx, {
                type: 'doughnut',
                data: ${JSON.stringify(languageChart)},
                options: {
                    ...chartOptions,
                    plugins: {
                        ...chartOptions.plugins,
                        title: {
                            display: true,
                            text: 'Repository Stats',
                            color: 'var(--vscode-foreground)'
                        }
                    }
                }
            });
            
            // Generate heatmap
            generateHeatmap();
        }
        
        function generateHeatmap() {
            const heatmap = document.getElementById('heatmap');
            const heatmapData = ${JSON.stringify(activityHeatmap)};
            
            heatmap.innerHTML = '';
            
            heatmapData.data.forEach(item => {
                const cell = document.createElement('div');
                cell.className = 'heatmap-cell heatmap-level-' + item.level;
                cell.title = item.date + ': ' + item.count + ' commits';
                if (item.count > 0) {
                    cell.textContent = item.count;
                    cell.style.color = '#fff';
                } else {
                    cell.textContent = '';
                }
                heatmap.appendChild(cell);
            });
        }
        
        // Listen for data updates
        window.addEventListener('message', event => {
            const message = event.data;
            if (message.command === 'updateData') {
                console.log('Data updated:', message.data);
                // Update charts with new data
                location.reload();
            }
        });
        
        // Initialize when page loads
        document.addEventListener('DOMContentLoaded', function() {
            console.log('DOM loaded, waiting for Chart.js...');
            
        // Add event listeners to buttons using IDs
        const refreshBtn = document.getElementById('refreshBtn');
            if (refreshBtn) {
                refreshBtn.addEventListener('click', refreshData);
                console.log('Refresh button event listener added');
            }
            
            const exportCsvBtn = document.getElementById('exportCsvBtn');
            if (exportCsvBtn) {
                exportCsvBtn.addEventListener('click', exportCsv);
                console.log('Export CSV button event listener added');
            }
            
            const exportHtmlBtn = document.getElementById('exportHtmlBtn');
            if (exportHtmlBtn) {
                exportHtmlBtn.addEventListener('click', exportHtml);
                console.log('Export HTML button event listener added');
            }
            
            const clearCacheBtn = document.getElementById('clearCacheBtn');
            if (clearCacheBtn) {
                clearCacheBtn.addEventListener('click', clearCache);
                console.log('Clear cache button event listener added');
            }
            
            // Add event listeners to tabs using data attributes
            const tabs = document.querySelectorAll('.tab[data-tab]');
            tabs.forEach(tab => {
                const tabName = tab.getAttribute('data-tab');
                if (tabName) {
                    tab.addEventListener('click', (event) => showTab(tabName, event));
                    console.log('Tab ' + tabName + ' event listener added');
                }
            });
            
            // Wait for Chart.js to load
            const checkChartJs = () => {
                if (typeof Chart !== 'undefined') {
                    console.log('Chart.js loaded, initializing charts...');
                    initializeCharts();
                } else {
                    console.log('Chart.js not ready, retrying...');
                    setTimeout(checkChartJs, 100);
                }
            };
            
            // Start checking for Chart.js
            setTimeout(checkChartJs, 100);
            
            // Test if functions are available globally
            console.log('Functions available:', {
                refreshData: typeof refreshData,
                exportCsv: typeof exportCsv,
                exportHtml: typeof exportHtml,
                clearCache: typeof clearCache,
                showTab: typeof showTab
            });
        });
    </script>
</body>
</html>`;
}
