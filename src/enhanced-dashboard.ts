import { ProcessedRepositoryData } from './data-processor';
import { ChartManager } from './chart-manager';

export function generateEnhancedDashboardHTML(data: ProcessedRepositoryData, owner: string, repo: string): string {
    const commitChart = ChartManager.generateCommitFrequencyChart(data.commitFrequency);
    const issuePRChart = ChartManager.generateIssuePRChart(data.issueStats, data.prStats);
    const contributorChart = ChartManager.generateContributorChart(data.contributorStats.topContributors);
    const languageChart = ChartManager.generateLanguageChart(data.repository.language, data.repository.stars, data.repository.forks);
    const activityHeatmap = ChartManager.generateActivityHeatmap(data.commitFrequency);
    
    const totalCommits = Object.values(data.commitFrequency).reduce((sum, count) => sum + count, 0);
    const activeDays = Object.keys(data.commitFrequency).length;
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitHub Insights Dashboard</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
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
            color: white;
        }
        .heatmap-level-0 { background: #ebedf0; }
        .heatmap-level-1 { background: #c6e48b; }
        .heatmap-level-2 { background: #7bc96f; }
        .heatmap-level-3 { background: #239a3b; }
        .heatmap-level-4 { background: #196127; }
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
            <h1>🚀 GitHub Insights Dashboard</h1>
            <p>Advanced repository analytics for VS Code</p>
            <div class="repo-info">
                <span class="live-indicator"></span>
                <strong>Live Data:</strong> ${data.repository.fullName}
            </div>
        </div>
        
        <div class="controls">
            <button class="btn" onclick="refreshData()">🔄 Refresh Data</button>
            <button class="btn secondary" onclick="exportCsv()">📊 Export CSV</button>
            <button class="btn secondary" onclick="exportHtml()">📄 Export HTML</button>
            <button class="btn secondary" onclick="clearCache()">🗑️ Clear Cache</button>
        </div>

        <div class="tabs">
            <div class="tab active" onclick="showTab('overview')">📊 Overview</div>
            <div class="tab" onclick="showTab('commits')">📈 Commits</div>
            <div class="tab" onclick="showTab('contributors')">👥 Contributors</div>
            <div class="tab" onclick="showTab('issues')">🐛 Issues & PRs</div>
            <div class="tab" onclick="showTab('analytics')">📊 Analytics</div>
        </div>

        <!-- Overview Tab -->
        <div id="overview" class="tab-content active">
            <div class="metrics-grid">
                <div class="metric-card">
                    <h3>📊 Repository Information</h3>
                    <p><strong>Repository:</strong> ${data.repository.fullName}</p>
                    <p><strong>Description:</strong> ${data.repository.description}</p>
                    <p><strong>Language:</strong> ${data.repository.language}</p>
                    <p><strong>Default Branch:</strong> ${data.repository.defaultBranch}</p>
                    <p><strong>Topics:</strong> ${data.repository.topics.join(', ') || 'None'}</p>
                    <p><strong>Created:</strong> ${new Date(data.repository.createdAt).toLocaleDateString()}</p>
                    <p><strong>Last Updated:</strong> ${new Date(data.repository.updatedAt).toLocaleDateString()}</p>
                </div>
                
                <div class="metric-card">
                    <h3>⭐ Repository Stats</h3>
                    <p><strong>Stars:</strong> <span class="number">${data.repository.stars}</span></p>
                    <p><strong>Forks:</strong> <span class="number">${data.repository.forks}</span></p>
                    <p><strong>Open Issues:</strong> <span class="number">${data.repository.openIssues}</span></p>
                    <p><strong>Subscribers:</strong> <span class="number">${data.repository.watchers}</span></p>
                </div>
                
                <div class="metric-card">
                    <h3>🐛 Issues & Pull Requests</h3>
                    <p><span class="status-indicator status-warning"></span><strong>Open Issues:</strong> <span class="number">${data.issueStats.open}</span></p>
                    <p><span class="status-indicator status-success"></span><strong>Closed Issues:</strong> <span class="number">${data.issueStats.closed}</span></p>
                    <p><span class="status-indicator status-info"></span><strong>Open PRs:</strong> <span class="number">${data.prStats.open}</span></p>
                    <p><span class="status-indicator status-success"></span><strong>Merged PRs:</strong> <span class="number">${data.prStats.merged}</span></p>
                    <p><strong>Avg Resolution Time:</strong> ${data.issueStats.averageResolutionTime} days</p>
                    <p><strong>Avg Review Time:</strong> ${data.prStats.averageReviewTime} days</p>
                </div>
                
                <div class="metric-card">
                    <h3>👥 Contributors</h3>
                    <p><strong>Total Contributors:</strong> <span class="number">${data.contributorStats.total}</span></p>
                    <p><strong>Bus Factor:</strong> <span class="number">${data.contributorStats.busFactor}</span></p>
                    <div class="contributor-list">
                        ${data.contributorStats.topContributors.slice(0, 5).map(contrib => `
                            <div class="contributor-item">
                                <div class="contributor-avatar" style="background-image: url('${contrib.avatar}'); background-size: cover;"></div>
                                <div class="contributor-info">
                                    <div class="contributor-name">${contrib.login}</div>
                                    <div class="contributor-contribs">${contrib.contributions} contributions</div>
                                </div>
                            </div>
                        `).join('')}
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
                <h3>📈 Commit Activity</h3>
                <p><strong>Total Commits (30 days):</strong> <span class="number">${totalCommits}</span></p>
                <p><strong>Active Days:</strong> <span class="number">${activeDays}</span></p>
                <p><strong>Average Commits per Day:</strong> <span class="number">${(totalCommits / Math.max(activeDays, 1)).toFixed(2)}</span></p>
                <p><strong>Commit Frequency:</strong> ${activeDays > 20 ? 'High' : activeDays > 10 ? 'Medium' : 'Low'}</p>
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
                <h3>👥 All Contributors</h3>
                <div class="contributor-list">
                    ${data.contributorStats.topContributors.map(contrib => `
                        <div class="contributor-item">
                            <div class="contributor-avatar" style="background-image: url('${contrib.avatar}'); background-size: cover;"></div>
                            <div class="contributor-info">
                                <div class="contributor-name">${contrib.login}</div>
                                <div class="contributor-contribs">${contrib.contributions} contributions</div>
                            </div>
                        </div>
                    `).join('')}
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
                    <h3>🐛 Issue Statistics</h3>
                    <p><strong>Open Issues:</strong> <span class="number">${data.issueStats.open}</span></p>
                    <p><strong>Closed Issues:</strong> <span class="number">${data.issueStats.closed}</span></p>
                    <p><strong>Total Issues:</strong> <span class="number">${data.issueStats.open + data.issueStats.closed}</span></p>
                    <p><strong>Resolution Rate:</strong> <span class="number">${((data.issueStats.closed / Math.max(data.issueStats.open + data.issueStats.closed, 1)) * 100).toFixed(1)}%</span></p>
                </div>
                
                <div class="metric-card">
                    <h3>🔄 Pull Request Statistics</h3>
                    <p><strong>Open PRs:</strong> <span class="number">${data.prStats.open}</span></p>
                    <p><strong>Merged PRs:</strong> <span class="number">${data.prStats.merged}</span></p>
                    <p><strong>Closed PRs:</strong> <span class="number">${data.prStats.closed}</span></p>
                    <p><strong>Merge Rate:</strong> <span class="number">${((data.prStats.merged / Math.max(data.prStats.merged + data.prStats.closed, 1)) * 100).toFixed(1)}%</span></p>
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
                    <h3>📊 Repository Health</h3>
                    <p><strong>Activity Score:</strong> <span class="number">${Math.min(100, (activeDays / 30) * 100).toFixed(1)}%</span></p>
                    <p><strong>Community Engagement:</strong> <span class="number">${data.repository.stars + data.repository.forks}</span></p>
                    <p><strong>Issue Resolution Rate:</strong> <span class="number">${((data.issueStats.closed / Math.max(data.issueStats.open + data.issueStats.closed, 1)) * 100).toFixed(1)}%</span></p>
                    <p><strong>PR Merge Rate:</strong> <span class="number">${((data.prStats.merged / Math.max(data.prStats.merged + data.prStats.closed, 1)) * 100).toFixed(1)}%</span></p>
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
        const vscode = acquireVsCodeApi();
        
        // Tab management
        function showTab(tabName) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            document.querySelectorAll('.tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
            
            // Redraw charts if needed
            if (tabName === 'commits' && window.commitChart) {
                window.commitChart.resize();
            }
        }
        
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
                cell.className = \`heatmap-cell heatmap-level-\${item.level}\`;
                cell.title = \`\${item.date}: \${item.count} commits\`;
                cell.textContent = item.count > 0 ? item.count : '';
                heatmap.appendChild(cell);
            });
        }
        
        // Event handlers
        function refreshData() {
            try {
                vscode.postMessage({ command: 'refresh' });
                showLoadingState('Refreshing data...');
            } catch (error) {
                console.error('Failed to refresh data:', error);
                showError('Failed to refresh data. Please try again.');
            }
        }
        
        function exportCsv() {
            try {
                vscode.postMessage({ command: 'exportCsv' });
                showLoadingState('Exporting CSV...');
            } catch (error) {
                console.error('Failed to export CSV:', error);
                showError('Failed to export CSV. Please try again.');
            }
        }
        
        function exportHtml() {
            try {
                vscode.postMessage({ command: 'exportHtml' });
                showLoadingState('Exporting HTML...');
            } catch (error) {
                console.error('Failed to export HTML:', error);
                showError('Failed to export HTML. Please try again.');
            }
        }
        
        function clearCache() {
            try {
                vscode.postMessage({ command: 'clearCache' });
                showLoadingState('Clearing cache...');
            } catch (error) {
                console.error('Failed to clear cache:', error);
                showError('Failed to clear cache. Please try again.');
            }
        }
        
        function showLoadingState(message) {
            // Hide any existing loading state first
            hideLoadingState();
            
            const loadingDiv = document.createElement('div');
            loadingDiv.id = 'loading-overlay';
            loadingDiv.innerHTML = \`
                <div style="
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                ">
                    <div style="
                        background: var(--vscode-panel-background);
                        padding: 20px;
                        border-radius: 8px;
                        text-align: center;
                        border: 1px solid var(--vscode-border);
                    ">
                        <div class="spinner" style="
                            border: 4px solid var(--vscode-border);
                            border-top: 4px solid var(--vscode-button-background);
                            border-radius: 50%;
                            width: 40px;
                            height: 40px;
                            animation: spin 1s linear infinite;
                            margin: 0 auto 15px;
                        "></div>
                        <p>\${message}</p>
                    </div>
                </div>
            \`;
            document.body.appendChild(loadingDiv);
            
            // Add timeout fallback (10 seconds)
            const timeoutId = setTimeout(() => {
                hideLoadingState();
                showError('Operation timed out. Please try again.');
            }, 10000);
            
            // Store timeout ID for potential clearing
            loadingDiv.dataset.timeoutId = timeoutId.toString();
        }
        
        function hideLoadingState() {
            const loadingDiv = document.getElementById('loading-overlay');
            if (loadingDiv) {
                // Clear timeout if it exists
                const timeoutId = loadingDiv.dataset.timeoutId;
                if (timeoutId) {
                    clearTimeout(parseInt(timeoutId));
                }
                loadingDiv.remove();
            }
        }
        
        function showError(message) {
            // Show error in the webview since we can't access VS Code API directly
            const errorDiv = document.createElement('div');
            errorDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; background: var(--vscode-errorForeground); color: var(--vscode-errorBackground); padding: 10px 15px; border-radius: 4px; z-index: 1001; font-size: 14px; max-width: 300px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
            errorDiv.textContent = message;
            document.body.appendChild(errorDiv);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 5000);
        }
        
        function showSuccess(message) {
            // Show success message in the webview
            const successDiv = document.createElement('div');
            successDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; background: var(--vscode-terminal-ansiGreen); color: var(--vscode-editor-background); padding: 10px 15px; border-radius: 4px; z-index: 1001; font-size: 14px; max-width: 300px; box-shadow: 0 2px 8px rgba(0,0,0,0.3);';
            successDiv.textContent = message;
            document.body.appendChild(successDiv);
            
            // Auto-remove after 3 seconds
            setTimeout(() => {
                if (successDiv.parentNode) {
                    successDiv.parentNode.removeChild(successDiv);
                }
            }, 3000);
        }
        
        // Listen for data updates
        window.addEventListener('message', event => {
            const message = event.data;
            if (message.command === 'updateData') {
                console.log('Data updated:', message.data);
                // Update charts with new data
                location.reload();
                hideLoadingState();
            } else if (message.command === 'error') {
                // Handle errors from extension
                hideLoadingState();
                showError(message.message || 'An error occurred');
            } else if (message.command === 'success') {
                // Handle success messages
                hideLoadingState();
                if (message.message) {
                    showSuccess(message.message);
                }
            }
        });
        
        // Initialize when page loads
        document.addEventListener('DOMContentLoaded', initializeCharts);
    </script>
</body>
</html>`;
}
