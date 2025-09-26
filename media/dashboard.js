// GitHub Insights Dashboard JavaScript
(function() {
    'use strict';

    const vscode = acquireVsCodeApi();
    let currentData = null;
    let charts = {};

    // Initialize the dashboard
    document.addEventListener('DOMContentLoaded', function() {
        initializeEventListeners();
        notifyReady();
    });

    function initializeEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', function() {
                switchTab(this.dataset.tab);
            });
        });

        // Control buttons
        document.getElementById('refresh-btn').addEventListener('click', refreshData);
        document.getElementById('export-pdf-btn').addEventListener('click', () => exportData('pdf'));
        document.getElementById('export-csv-btn').addEventListener('click', () => exportData('csv'));

        // Listen for messages from the extension
        window.addEventListener('message', handleMessage);
    }

    function handleMessage(event) {
        const message = event.data;
        
        switch (message.type) {
            case 'data.update':
                currentData = message.payload;
                updateDashboard();
                break;
                
            case 'ui.loading':
                toggleLoading(message.payload.loading);
                break;
                
            case 'error':
                showError(message.payload.message);
                break;
                
            case 'action.export':
                handleExportAction(message.payload);
                break;
        }
    }

    function notifyReady() {
        vscode.postMessage({
            type: 'ui.ready'
        });
    }

    function refreshData() {
        vscode.postMessage({
            type: 'action.refresh'
        });
    }

    function exportData(format) {
        if (!currentData) {
            showError('No data available to export');
            return;
        }

        vscode.postMessage({
            type: 'action.export',
            payload: { format, data: currentData }
        });
    }

    function handleExportAction(payload) {
        if (payload.format === 'pdf') {
            exportToPdf();
        } else if (payload.format === 'csv') {
            exportToCsv();
        }
    }

    function updateDashboard() {
        if (!currentData) return;

        updateRepositoryInfo();
        updateCommitChart();
        updateIssuesPrsStats();
        updateContributorsList();
        updateCommitsChart();
        updateIssuesChart();
        updatePrsChart();
        updateContributorsChart();
        updateCommitsList();
        updateIssuesList();
        updateContributorsTable();
    }

    function updateRepositoryInfo() {
        const repoInfo = document.getElementById('repo-info');
        if (!repoInfo || !currentData.repository) return;

        const repo = currentData.repository;
        repoInfo.innerHTML = `
            <div class="info-item">
                <div class="info-label">Name</div>
                <div class="info-value">${repo.name}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Owner</div>
                <div class="info-value">${repo.owner}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Stars</div>
                <div class="info-value">${repo.stars.toLocaleString()}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Forks</div>
                <div class="info-value">${repo.forks.toLocaleString()}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Open Issues</div>
                <div class="info-value">${repo.openIssues.toLocaleString()}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Language</div>
                <div class="info-value">${repo.language}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Created</div>
                <div class="info-value">${new Date(repo.createdAt).toLocaleDateString()}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Updated</div>
                <div class="info-value">${new Date(repo.updatedAt).toLocaleDateString()}</div>
            </div>
        `;
    }

    function updateCommitChart() {
        const canvas = document.getElementById('commit-chart');
        if (!canvas || !currentData.commitFrequency) return;

        const ctx = canvas.getContext('2d');
        const data = processCommitFrequencyData();

        if (charts.commitChart) {
            charts.commitChart.destroy();
        }

        charts.commitChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Commits',
                    data: data.values,
                    borderColor: '#007acc',
                    backgroundColor: 'rgba(0, 122, 204, 0.1)',
                    tension: 0.4,
                    fill: true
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
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    function updateIssuesPrsStats() {
        const container = document.getElementById('issues-prs-stats');
        if (!container || !currentData.issueStats || !currentData.prStats) return;

        const issueStats = currentData.issueStats;
        const prStats = currentData.prStats;

        container.innerHTML = `
            <div class="stat-item">
                <div class="stat-number">${issueStats.open}</div>
                <div class="stat-label">Open Issues</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${issueStats.closed}</div>
                <div class="stat-label">Closed Issues</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${prStats.open}</div>
                <div class="stat-label">Open PRs</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${prStats.merged}</div>
                <div class="stat-label">Merged PRs</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${issueStats.averageResolutionTime.toFixed(1)}</div>
                <div class="stat-label">Avg Issue Resolution (days)</div>
            </div>
            <div class="stat-item">
                <div class="stat-number">${prStats.averageReviewTime.toFixed(1)}</div>
                <div class="stat-label">Avg PR Review (days)</div>
            </div>
        `;
    }

    function updateContributorsList() {
        const container = document.getElementById('contributors-list');
        if (!container || !currentData.contributorStats) return;

        const contributors = currentData.contributorStats.topContributors || [];
        
        container.innerHTML = contributors.map(contributor => `
            <div class="contributor-item" onclick="openUrl('${contributor.htmlUrl}')">
                <img src="${contributor.avatarUrl}" alt="${contributor.login}" class="contributor-avatar">
                <div class="contributor-info">
                    <div class="contributor-name">${contributor.login}</div>
                    <div class="contributor-contributions">${contributor.contributions} contributions</div>
                </div>
            </div>
        `).join('');
    }

    function updateCommitsChart() {
        const canvas = document.getElementById('commits-chart');
        if (!canvas || !currentData.commitFrequency) return;

        const ctx = canvas.getContext('2d');
        const data = processCommitFrequencyData();

        if (charts.commitsChart) {
            charts.commitsChart.destroy();
        }

        charts.commitsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Commits per Day',
                    data: data.values,
                    backgroundColor: '#007acc',
                    borderColor: '#005a9e',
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
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }

    function updateIssuesChart() {
        const canvas = document.getElementById('issues-chart');
        if (!canvas || !currentData.issueStats) return;

        const ctx = canvas.getContext('2d');
        const issueStats = currentData.issueStats;

        if (charts.issuesChart) {
            charts.issuesChart.destroy();
        }

        charts.issuesChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Open', 'Closed'],
                datasets: [{
                    data: [issueStats.open, issueStats.closed],
                    backgroundColor: ['#f85149', '#238636'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    function updatePrsChart() {
        const canvas = document.getElementById('prs-chart');
        if (!canvas || !currentData.prStats) return;

        const ctx = canvas.getContext('2d');
        const prStats = currentData.prStats;

        if (charts.prsChart) {
            charts.prsChart.destroy();
        }

        charts.prsChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Open', 'Closed', 'Merged'],
                datasets: [{
                    data: [prStats.open, prStats.closed, prStats.merged],
                    backgroundColor: ['#f85149', '#da3633', '#238636'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    function updateContributorsChart() {
        const canvas = document.getElementById('contributors-chart');
        if (!canvas || !currentData.contributorStats) return;

        const ctx = canvas.getContext('2d');
        const contributors = currentData.contributorStats.topContributors || [];
        const top10 = contributors.slice(0, 10);

        if (charts.contributorsChart) {
            charts.contributorsChart.destroy();
        }

        charts.contributorsChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: top10.map(c => c.login),
                datasets: [{
                    label: 'Contributions',
                    data: top10.map(c => c.contributions),
                    backgroundColor: '#007acc',
                    borderColor: '#005a9e',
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
                        beginAtZero: true
                    }
                }
            }
        });
    }

    function updateCommitsList() {
        const container = document.getElementById('commits-list');
        if (!container || !currentData.commits) return;

        const commits = currentData.commits.slice(0, 50); // Show last 50 commits
        
        container.innerHTML = commits.map(commit => `
            <div class="commit-item" onclick="openUrl('${commit.url}')">
                <div class="commit-sha">${commit.sha.substring(0, 7)}</div>
                <div class="commit-message">${commit.message.split('\n')[0]}</div>
                <div class="commit-author">${commit.author}</div>
                <div class="commit-date">${new Date(commit.date).toLocaleDateString()}</div>
            </div>
        `).join('');
    }

    function updateIssuesList() {
        const container = document.getElementById('issues-list');
        if (!container || !currentData.issues) return;

        const issues = currentData.issues.slice(0, 50); // Show last 50 issues
        
        container.innerHTML = issues.map(issue => `
            <div class="issue-item" onclick="openUrl('${issue.htmlUrl}')">
                <div class="issue-number">#${issue.number}</div>
                <div class="issue-title">${issue.title}</div>
                <div class="issue-state ${issue.state}">${issue.state}</div>
            </div>
        `).join('');
    }

    function updateContributorsTable() {
        const container = document.getElementById('contributors-table');
        if (!container || !currentData.contributors) return;

        const contributors = currentData.contributors;
        
        container.innerHTML = `
            <table class="contributors-table">
                <thead>
                    <tr>
                        <th>Contributor</th>
                        <th>Contributions</th>
                        <th>Profile</th>
                    </tr>
                </thead>
                <tbody>
                    ${contributors.map(contributor => `
                        <tr onclick="openUrl('${contributor.htmlUrl}')">
                            <td>
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <img src="${contributor.avatarUrl}" alt="${contributor.login}" style="width: 24px; height: 24px; border-radius: 50%;">
                                    ${contributor.login}
                                </div>
                            </td>
                            <td>${contributor.contributions}</td>
                            <td>
                                <button class="btn btn-secondary" onclick="event.stopPropagation(); openUrl('${contributor.htmlUrl}')">
                                    View Profile
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function processCommitFrequencyData() {
        if (!currentData.commitFrequency) return { labels: [], values: [] };

        const frequency = currentData.commitFrequency;
        const dates = Object.keys(frequency).sort();
        const labels = dates.map(date => new Date(date).toLocaleDateString());
        const values = dates.map(date => frequency[date]);

        return { labels, values };
    }

    function switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    }

    function toggleLoading(loading) {
        const loadingEl = document.getElementById('loading');
        const contentEl = document.getElementById('content');
        
        if (loading) {
            loadingEl.classList.remove('hidden');
            contentEl.classList.add('hidden');
        } else {
            loadingEl.classList.add('hidden');
            contentEl.classList.remove('hidden');
        }
    }

    function showError(message) {
        const errorEl = document.getElementById('error');
        const errorMessageEl = document.getElementById('error-message');
        
        errorMessageEl.textContent = message;
        errorEl.classList.remove('hidden');
        
        // Hide error after 5 seconds
        setTimeout(() => {
            errorEl.classList.add('hidden');
        }, 5000);
    }

    function openUrl(url) {
        vscode.postMessage({
            type: 'action.openUrl',
            payload: { url }
        });
    }

    function exportToPdf() {
        // This would use jsPDF to generate PDF
        // For now, just show a message
        showError('PDF export not yet implemented');
    }

    function exportToCsv() {
        // This would generate CSV data
        // For now, just show a message
        showError('CSV export handled by extension');
    }

    // Make functions globally available
    window.openUrl = openUrl;
    window.exportToPdf = exportToPdf;
    window.exportToCsv = exportToCsv;

})();
