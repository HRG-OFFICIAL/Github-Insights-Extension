import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { ProcessedRepositoryData } from './data-processor';

export class ExportManager {
    static async exportToCSV(data: ProcessedRepositoryData, owner: string, repo: string): Promise<string> {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${owner}-${repo}-insights-${timestamp}.csv`;
            
            // Get export folder from settings
            const config = vscode.workspace.getConfiguration('githubInsights');
            const exportFolder = config.get<string>('exportFolder') || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '';
            
            if (!exportFolder) {
                throw new Error('No export folder configured. Please set a workspace folder or configure the export folder in settings.');
            }
            
            // Ensure export folder exists
            if (!fs.existsSync(exportFolder)) {
                fs.mkdirSync(exportFolder, { recursive: true });
            }
            
            const filePath = path.join(exportFolder, filename);
        
        // Prepare CSV data
        const csvLines: string[] = [];
        
        // Header
        csvLines.push('GitHub Insights Dashboard Export');
        csvLines.push(`Repository: ${data.repository.fullName}`);
        csvLines.push(`Generated: ${new Date().toISOString()}`);
        csvLines.push('');
        
        // Repository Information
        csvLines.push('Repository Information');
        csvLines.push('Field,Value');
        csvLines.push(`Name,${data.repository.name}`);
        csvLines.push(`Full Name,${data.repository.fullName}`);
        csvLines.push(`Owner,${data.repository.owner}`);
        csvLines.push(`Description,"${data.repository.description}"`);
        csvLines.push(`Language,${data.repository.language}`);
        csvLines.push(`Default Branch,${data.repository.defaultBranch}`);
        csvLines.push(`Stars,${data.repository.stars}`);
        csvLines.push(`Forks,${data.repository.forks}`);
        csvLines.push(`Open Issues,${data.repository.openIssues}`);
        csvLines.push(`Watchers,${data.repository.watchers}`);
        csvLines.push(`Created,${data.repository.createdAt}`);
        csvLines.push(`Updated,${data.repository.updatedAt}`);
        csvLines.push('');
        
        // Issues & PRs
        csvLines.push('Issues & Pull Requests');
        csvLines.push('Type,Open,Closed,Average Time (days)');
        csvLines.push(`Issues,${data.issueStats.open},${data.issueStats.closed},${data.issueStats.averageResolutionTime.toFixed(1)}`);
        csvLines.push(`Pull Requests,${data.prStats.open},${data.prStats.merged},${data.prStats.averageReviewTime.toFixed(1)}`);
        csvLines.push('');
        
        // Contributors
        csvLines.push('Contributors');
        csvLines.push('Total Contributors,Bus Factor');
        csvLines.push(`${data.contributorStats.total},${data.contributorStats.busFactor}`);
        csvLines.push('');
        csvLines.push('Top Contributors');
        csvLines.push('Rank,Username,Contributions');
        data.contributorStats.topContributors.forEach((contributor, index) => {
            csvLines.push(`${index + 1},${contributor.login},${contributor.contributions}`);
        });
        csvLines.push('');
        
        // Commit Frequency
        csvLines.push('Commit Frequency (Last 30 Days)');
        csvLines.push('Date,Commits');
        Object.entries(data.commitFrequency).forEach(([date, count]) => {
            csvLines.push(`${date},${count}`);
        });
        csvLines.push('');
        
        // Summary Statistics
        const totalCommits = Object.values(data.commitFrequency).reduce((sum, count) => sum + count, 0);
        const activeDays = Object.keys(data.commitFrequency).length;
        
        csvLines.push('Summary Statistics');
        csvLines.push('Metric,Value');
        csvLines.push(`Total Commits (30 days),${totalCommits}`);
        csvLines.push(`Active Days (30 days),${activeDays}`);
        csvLines.push(`Average Commits per Day,${(totalCommits / Math.max(activeDays, 1)).toFixed(2)}`);
        csvLines.push(`Commit Frequency,${activeDays > 20 ? 'High' : activeDays > 10 ? 'Medium' : 'Low'}`);
        
            // Write file
            const csvContent = csvLines.join('\n');
            fs.writeFileSync(filePath, csvContent, 'utf8');
            
            vscode.window.showInformationMessage(`CSV exported successfully: ${filename}`, 'Open Folder')
                .then(selection => {
                    if (selection === 'Open Folder') {
                        vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(exportFolder));
                    }
                });
            
            return filePath;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            vscode.window.showErrorMessage(`Failed to export CSV: ${errorMessage}`);
            throw error;
        }
    }

    static async exportToHTML(data: ProcessedRepositoryData, owner: string, repo: string): Promise<string> {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = `${owner}-${repo}-insights-${timestamp}.html`;
            
            // Get export folder from settings
            const config = vscode.workspace.getConfiguration('githubInsights');
            const exportFolder = config.get<string>('exportFolder') || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '';
            
            if (!exportFolder) {
                throw new Error('No export folder configured. Please set a workspace folder or configure the export folder in settings.');
            }
            
            // Ensure export folder exists
            if (!fs.existsSync(exportFolder)) {
                fs.mkdirSync(exportFolder, { recursive: true });
            }
            
            const filePath = path.join(exportFolder, filename);
            
            // Generate professional HTML content optimized for PDF
            const htmlContent = this.generateProfessionalHTML(data, owner, repo);
            
            // Write HTML file
            fs.writeFileSync(filePath, htmlContent, 'utf8');
            
            // Show success message
            vscode.window.showInformationMessage(
                'Professional HTML report generated! Open the file in your browser to view interactive visualizations.',
                'Open File'
            ).then(selection => {
                if (selection === 'Open File') {
                    vscode.commands.executeCommand('vscode.open', vscode.Uri.file(filePath));
                }
            });
            
            return filePath;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
            vscode.window.showErrorMessage(`Failed to export HTML: ${errorMessage}`);
            throw error;
        }
    }

    private static generateProfessionalHTML(data: ProcessedRepositoryData, owner: string, repo: string): string {
        const totalCommits = Object.values(data.commitFrequency).reduce((sum, count) => sum + count, 0);
        const activeDays = Object.keys(data.commitFrequency).length;
        const avgCommitsPerDay = totalCommits / Math.max(activeDays, 1);
        const commitFrequency = activeDays > 20 ? 'High' : activeDays > 10 ? 'Medium' : 'Low';
        
        // Prepare chart data
        const commitData = Object.entries(data.commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b))
            .slice(-30); // Last 30 days
        
        const contributorData = data.contributorStats.topContributors.slice(0, 10);
        const issuesData = [
            { label: 'Open Issues', value: data.issueStats.open, color: '#dc2626' },   // red-600
            { label: 'Closed Issues', value: data.issueStats.closed, color: '#16a34a' } // green-600
        ];
        const prData = [
            { label: 'Open PRs', value: data.prStats.open, color: '#f59e0b' },         // amber-500
            { label: 'Merged PRs', value: data.prStats.merged, color: '#2563eb' }      // blue-600
        ];
        
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitHub Insights Report - ${data.repository.fullName}</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        @media print {
            body { margin: 0; }
            .no-print { display: none; }
            .page-break { page-break-before: always; }
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #fff;
            padding: 20px;
        }
        
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
            border-radius: 8px;
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
            font-weight: 300;
        }
        
        .header .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
            margin-bottom: 20px;
        }
        
        .repo-info {
            background: rgba(255,255,255,0.1);
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
        }
        
        .repo-name {
            font-size: 1.5em;
            font-weight: 600;
            margin-bottom: 10px;
        }
        
        .repo-description {
            font-size: 1.1em;
            opacity: 0.9;
        }
        
        .content {
            padding: 40px;
        }
        
        .section {
            margin-bottom: 40px;
        }
        
        .section h2 {
            color: #1f2937;
            font-size: 1.8em;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #2563eb;
            position: relative;
        }
        
        .section h2::after {
            content: '';
            position: absolute;
            bottom: -3px;
            left: 0;
            width: 50px;
            height: 3px;
            background: #dc2626;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        
        .stat-card {
            background: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            border-left: 4px solid #2563eb;
            transition: transform 0.2s;
        }
        
        .stat-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .stat-number {
            font-size: 2.5em;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 5px;
        }
        
        .stat-label {
            color: #6b7280;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .contributors-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            background: white;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .contributors-table th {
            background: #374151;
            color: white;
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        
        .contributors-table td {
            padding: 15px;
            border-bottom: 1px solid #ecf0f1;
        }
        
        .contributors-table tr:hover {
            background: #f8f9fa;
        }
        
        .contributor-rank {
            font-weight: 700;
            color: #2563eb;
            width: 50px;
        }
        
        .contributor-name {
            font-weight: 600;
            color: #1f2937;
        }
        
        .contributor-contributions {
            text-align: right;
            color: #6b7280;
        }
        
        .activity-summary {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        
        .activity-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px 0;
            border-bottom: 1px solid #ecf0f1;
        }
        
        .activity-item:last-child {
            border-bottom: none;
        }
        
        .activity-label {
            font-weight: 600;
            color: #1f2937;
        }
        
        .activity-value {
            color: #6b7280;
            font-weight: 500;
        }
        
        .footer {
            background: #374151;
            color: white;
            padding: 20px;
            text-align: center;
            font-size: 0.9em;
        }
        
        .print-instructions {
            background: #eff6ff;
            border: 1px solid #2563eb;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            text-align: center;
        }
        
        .print-instructions h3 {
            color: #1d4ed8;
            margin-bottom: 10px;
        }
        
        .print-instructions p {
            color: #374151;
            margin-bottom: 10px;
        }
        
        .print-button {
            background: #2563eb;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            transition: background 0.2s;
        }
        
        .print-button:hover {
            background: #1d4ed8;
        }
        
        @media print {
            .print-instructions {
                display: none;
            }
        }
        
        .chart-container {
            position: relative;
            height: 300px;
            margin: 20px 0;
            background: white;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        
        .chart-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }
        
        .chart-title {
            font-size: 1.2em;
            font-weight: 600;
            color: #1f2937;
            margin-bottom: 15px;
            text-align: center;
        }
        
        .mini-chart {
            height: 200px;
            margin: 10px 0;
        }
        
        .chart-legend {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 15px;
            margin-top: 10px;
        }
        
        .legend-item {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        
        .legend-color {
            width: 12px;
            height: 12px;
            border-radius: 50%;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 GitHub Insights Report</h1>
            <div class="subtitle">Comprehensive Repository Analytics</div>
            <div class="repo-info">
                <div class="repo-name">${data.repository.fullName}</div>
                <div class="repo-description">${data.repository.description || 'No description available'}</div>
            </div>
        </div>
        
        <div class="content">
            <div class="print-instructions no-print">
                <h3>🖨️ Convert to PDF</h3>
                <p>To convert this report to PDF, use your browser's print function:</p>
                <p><strong>Ctrl+P</strong> (Windows/Linux) or <strong>Cmd+P</strong> (Mac) → Select "Save as PDF"</p>
                <button class="print-button" onclick="window.print()">🖨️ Print / Save as PDF</button>
            </div>
            
            <div class="section">
                <h2>📈 Repository Statistics</h2>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${data.repository.stars.toLocaleString()}</div>
                        <div class="stat-label">Stars</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.repository.forks.toLocaleString()}</div>
                        <div class="stat-label">Forks</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.repository.openIssues}</div>
                        <div class="stat-label">Open Issues</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.repository.watchers.toLocaleString()}</div>
                        <div class="stat-label">Watchers</div>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h2>⚡ Activity Overview (Last 30 Days)</h2>
                <div class="activity-summary">
                    <div class="activity-item">
                        <span class="activity-label">Total Commits</span>
                        <span class="activity-value">${totalCommits}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Active Days</span>
                        <span class="activity-value">${activeDays}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Average Commits per Day</span>
                        <span class="activity-value">${avgCommitsPerDay.toFixed(2)}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Commit Frequency</span>
                        <span class="activity-value">${commitFrequency}</span>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h2>🐛 Issues & Pull Requests</h2>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${data.issueStats.open}</div>
                        <div class="stat-label">Open Issues</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.issueStats.closed}</div>
                        <div class="stat-label">Closed Issues</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.prStats.open}</div>
                        <div class="stat-label">Open PRs</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.prStats.merged}</div>
                        <div class="stat-label">Merged PRs</div>
                    </div>
                </div>
                <div class="activity-summary">
                    <div class="activity-item">
                        <span class="activity-label">Average Issue Resolution Time</span>
                        <span class="activity-value">${data.issueStats.averageResolutionTime.toFixed(1)} days</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Average PR Review Time</span>
                        <span class="activity-value">${data.prStats.averageReviewTime.toFixed(1)} days</span>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h2>👥 Contributors</h2>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-number">${data.contributorStats.total}</div>
                        <div class="stat-label">Total Contributors</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-number">${data.contributorStats.busFactor}</div>
                        <div class="stat-label">Bus Factor</div>
                    </div>
                </div>
                
                <h3 style="margin: 30px 0 20px 0; color: #2c3e50;">Top Contributors</h3>
                <table class="contributors-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Contributor</th>
                            <th>Contributions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.contributorStats.topContributors.slice(0, 10).map((contributor, index) => `
                            <tr>
                                <td class="contributor-rank">#${index + 1}</td>
                                <td class="contributor-name">${contributor.login}</td>
                                <td class="contributor-contributions">${contributor.contributions.toLocaleString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            
            <div class="section">
                <h2>📈 Visual Analytics</h2>
                <div class="chart-grid">
                    <div class="chart-container">
                        <div class="chart-title">📊 Commit Activity (Last 30 Days)</div>
                        <canvas id="commitChart"></canvas>
                    </div>
                    <div class="chart-container">
                        <div class="chart-title">🐛 Issues Distribution</div>
                        <canvas id="issuesChart"></canvas>
                        <div class="chart-legend">
                            ${issuesData.map(item => `
                                <div class="legend-item">
                                    <div class="legend-color" style="background: ${item.color}"></div>
                                    <span>${item.label}: ${item.value}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="chart-container">
                        <div class="chart-title">🔀 Pull Requests Distribution</div>
                        <canvas id="prChart"></canvas>
                        <div class="chart-legend">
                            ${prData.map(item => `
                                <div class="legend-item">
                                    <div class="legend-color" style="background: ${item.color}"></div>
                                    <span>${item.label}: ${item.value}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    <div class="chart-container">
                        <div class="chart-title">👥 Top Contributors</div>
                        <canvas id="contributorsChart"></canvas>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <h2>📋 Repository Details</h2>
                <div class="activity-summary">
                    <div class="activity-item">
                        <span class="activity-label">Language</span>
                        <span class="activity-value">${data.repository.language}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Default Branch</span>
                        <span class="activity-value">${data.repository.defaultBranch}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Created</span>
                        <span class="activity-value">${new Date(data.repository.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="activity-item">
                        <span class="activity-label">Last Updated</span>
                        <span class="activity-value">${new Date(data.repository.updatedAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="footer">
            <p>Generated by GitHub Insights Dashboard VS Code Extension</p>
            <p>Report generated on ${new Date().toLocaleString()}</p>
        </div>
    </div>
    
    <script>
        // Chart.js configuration
        Chart.defaults.font.family = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif';
        Chart.defaults.color = '#6b7280';
        
        // Commit Activity Chart
        const commitCtx = document.getElementById('commitChart').getContext('2d');
        new Chart(commitCtx, {
            type: 'line',
            data: {
                labels: ${JSON.stringify(commitData.map(([date]) => new Date(date).toLocaleDateString()))},
                datasets: [{
                    label: 'Commits',
                    data: ${JSON.stringify(commitData.map(([, count]) => count))},
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(107,114,128,0.2)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(107,114,128,0.2)'
                        }
                    }
                }
            }
        });
        
        // Issues Distribution Chart
        const issuesCtx = document.getElementById('issuesChart').getContext('2d');
        new Chart(issuesCtx, {
            type: 'doughnut',
            data: {
                labels: ${JSON.stringify(issuesData.map(item => item.label))},
                datasets: [{
                    data: ${JSON.stringify(issuesData.map(item => item.value))},
                    backgroundColor: ${JSON.stringify(issuesData.map(item => item.color))},
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
        
        // Pull Requests Distribution Chart
        const prCtx = document.getElementById('prChart').getContext('2d');
        new Chart(prCtx, {
            type: 'doughnut',
            data: {
                labels: ${JSON.stringify(prData.map(item => item.label))},
                datasets: [{
                    data: ${JSON.stringify(prData.map(item => item.value))},
                    backgroundColor: ${JSON.stringify(prData.map(item => item.color))},
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
        
        // Contributors Chart
        const contributorsCtx = document.getElementById('contributorsChart').getContext('2d');
        new Chart(contributorsCtx, {
            type: 'bar',
            data: {
                labels: ${JSON.stringify(contributorData.map(c => c.login))},
                datasets: [{
                    label: 'Contributions',
                    data: ${JSON.stringify(contributorData.map(c => c.contributions))},
                    backgroundColor: '#2563eb',
                    borderColor: '#1d4ed8',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(107,114,128,0.2)'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(107,114,128,0.2)'
                        }
                    }
                }
            }
        });
    </script>
</body>
</html>`;
    }
}
