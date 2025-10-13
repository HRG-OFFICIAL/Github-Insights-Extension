import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { ProcessedRepositoryData } from "./data-processor";

export class ExportManager {
  static async exportToJSON(
    data: ProcessedRepositoryData,
    _owner: string,
    _repo: string
  ): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `${_owner}-${_repo}-insights-${timestamp}.json`;

      const config = vscode.workspace.getConfiguration("githubInsights");
      const exportFolder =
        config.get<string>("exportFolder") ||
        vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
        "";
      if (!exportFolder) {
        throw new Error(
          "No export folder configured. Please set a workspace folder or configure the export folder in settings."
        );
      }
      if (!fs.existsSync(exportFolder)) {
        fs.mkdirSync(exportFolder, { recursive: true });
      }
      const filePath = path.join(exportFolder, filename);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");

      vscode.window
        .showInformationMessage(
          `JSON exported successfully: ${filename}`,
          "Open Folder"
        )
        .then((selection) => {
          if (selection === "Open Folder") {
            vscode.commands.executeCommand(
              "revealFileInOS",
              vscode.Uri.file(exportFolder)
            );
          }
        });

      return filePath;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      vscode.window.showErrorMessage(`Failed to export JSON: ${errorMessage}`);
      throw error;
    }
  }

  static async exportToCSV(
    data: ProcessedRepositoryData,
    owner: string,
    repo: string
  ): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
            const filename = `${owner}-${repo}-insights-${timestamp}.csv`;
            
            // Get export folder from settings
      const config = vscode.workspace.getConfiguration("githubInsights");
      const exportFolder =
        config.get<string>("exportFolder") ||
        vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
        "";
            
            if (!exportFolder) {
        throw new Error(
          "No export folder configured. Please set a workspace folder or configure the export folder in settings."
        );
            }
            
            // Ensure export folder exists
            if (!fs.existsSync(exportFolder)) {
                fs.mkdirSync(exportFolder, { recursive: true });
            }
            
            const filePath = path.join(exportFolder, filename);
        
      // Generate CSV content
      const csvContent = this.generateCSV(data);

      // Write CSV file with BOM for proper UTF-8 encoding
      fs.writeFileSync(filePath, "\uFEFF" + csvContent, "utf8");

      // Show success message
      vscode.window
        .showInformationMessage(
          `CSV exported successfully: ${filename}`,
          "Open Folder"
        )
        .then((selection) => {
          if (selection === "Open Folder") {
            vscode.commands.executeCommand(
              "revealFileInOS",
              vscode.Uri.file(exportFolder)
            );
                    }
                });
            
            return filePath;
        } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
            vscode.window.showErrorMessage(`Failed to export CSV: ${errorMessage}`);
            throw error;
        }
    }

  static async exportToHTML(
    data: ProcessedRepositoryData,
    owner: string,
    repo: string
  ): Promise<string> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
            const filename = `${owner}-${repo}-insights-${timestamp}.html`;
            
            // Get export folder from settings
      const config = vscode.workspace.getConfiguration("githubInsights");
      const exportFolder =
        config.get<string>("exportFolder") ||
        vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ||
        "";
            
            if (!exportFolder) {
        throw new Error(
          "No export folder configured. Please set a workspace folder or configure the export folder in settings."
        );
            }
            
            // Ensure export folder exists
            if (!fs.existsSync(exportFolder)) {
                fs.mkdirSync(exportFolder, { recursive: true });
            }
            
            const filePath = path.join(exportFolder, filename);
            
      // Generate professional HTML content with external dependencies
      const htmlContent = this.generateProfessionalHTML(data);
            
            // Write HTML file
      fs.writeFileSync(filePath, htmlContent, "utf8");
            
            // Show success message
      vscode.window
        .showInformationMessage(
          "Professional HTML report generated! Open the file in your browser to view interactive visualizations.",
          "Open File"
        )
        .then((selection) => {
          if (selection === "Open File") {
            vscode.commands.executeCommand(
              "vscode.open",
              vscode.Uri.file(filePath)
            );
                }
            });
            
            return filePath;
        } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
            vscode.window.showErrorMessage(`Failed to export HTML: ${errorMessage}`);
            throw error;
        }
    }

  private static generateProfessionalHTML(
    data: ProcessedRepositoryData
  ): string {
    const escapeHtml = (input: string) =>
      input
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

    const repoFullName = escapeHtml(data.repository.fullName);
    const repoDescription = escapeHtml(
      data.repository.description || "No description available"
    );
    const totalCommits = Object.values(data.commitFrequency).reduce(
      (sum, count) => sum + count,
      0
    );
        const activeDays = Object.keys(data.commitFrequency).length;
        const avgCommitsPerDay = totalCommits / Math.max(activeDays, 1);
    const commitFrequency =
      activeDays > 20 ? "High" : activeDays > 10 ? "Medium" : "Low";
        
        // Prepare chart data
        const commitData = Object.entries(data.commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b))
            .slice(-30); // Last 30 days
        
        const contributorData = data.contributorStats.topContributors.slice(0, 10);
        const issuesData = [
      { label: "Open Issues", value: data.issueStats.open, color: "#dc2626" },
      {
        label: "Closed Issues",
        value: data.issueStats.closed,
        color: "#16a34a",
      },
        ];
        const prData = [
      { label: "Open PRs", value: data.prStats.open, color: "#f59e0b" },
      { label: "Merged PRs", value: data.prStats.merged, color: "#2563eb" },
    ];
    const issuesAndPRsData = [
      { label: "Open Issues", value: data.issueStats.open, color: "#dc2626" },
      {
        label: "Closed Issues",
        value: data.issueStats.closed,
        color: "#16a34a",
      },
      { label: "Open PRs", value: data.prStats.open, color: "#f59e0b" },
      { label: "Merged PRs", value: data.prStats.merged, color: "#2563eb" },
        ];
        
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GitHub Insights Report - ${repoFullName}</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        @media print {
            .no-print { display: none !important; }
            body { margin: 0; padding: 20px; }
            .container { max-width: none; }
        }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; 
            margin: 0;
            padding: 20px; 
            background: #f8fafc; 
            color: #1a202c;
            line-height: 1.6;
        }
        .container {
            max-width: 1200px; 
            margin: 0 auto;
            background: white;
            border-radius: 12px; 
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #121212 0%, #242424 100%); 
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            margin: 0 0 10px 0; 
            font-size: 2.5rem; 
            font-weight: 700; 
        }
        .header p { 
            margin: 0; 
            font-size: 1.2rem; 
            opacity: 0.9;
        }
        .repo-info {
            margin-top: 20px; 
            padding: 15px; 
            background: rgba(255, 255, 255, 0.1); 
            border-radius: 8px;
            display: inline-block; 
        }
        .content {
            padding: 40px;
        }
        .metrics-grid { 
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); 
            gap: 30px; 
            margin: 30px 0; 
        }
        .metric-card { 
            background: #ffffff; 
            padding: 25px; 
            border-radius: 12px; 
            border: 1px solid #e5e7eb; 
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1); 
            transition: all 0.2s ease;
            position: relative;
            overflow: hidden;
        }
        .metric-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #121212 0%, #242424 100%);
        }
        .metric-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1), 0 3px 6px rgba(0, 0, 0, 0.08);
        }
        .metric-card h3 { 
            margin: 0 0 20px 0; 
            color: #2d3748; 
            font-size: 1.3rem; 
            font-weight: 600; 
        }
        .metric-card p { 
            margin: 10px 0; 
            color: #4a5568; 
        }
        .number { 
            font-weight: bold; 
            color: #242424; 
            font-size: 1.1em; 
        }
        .chart-container { 
            margin: 30px 0; 
            padding: 25px; 
            background: white;
            border-radius: 12px; 
            border: 1px solid #e5e7eb;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1); 
            transition: all 0.2s ease;
        }
        .chart-container:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
        }
        .chart-container h3 { 
            margin: 0 0 20px 0; 
            color: #2d3748; 
            font-size: 1.3rem; 
            font-weight: 600;
        }
        .chart-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 30px;
            margin: 20px 0;
        }
        .chart-wrapper {
            background: white;
            padding: 25px;
            border-radius: 12px;
            border: 1px solid #e5e7eb;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1);
            transition: all 0.2s ease;
        }
        .chart-wrapper:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06);
        }
        .chart-wrapper canvas {
            max-height: 300px;
            width: 100% !important;
            height: 300px !important;
        }
        .chart-container canvas {
            max-height: 200px;
            width: 100% !important;
            height: 200px !important;
        }
        .contributor-list { 
            display: flex; 
            flex-direction: column; 
            gap: 15px; 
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
            background: #ffffff;
            border: 2px solid #d0d7de;
            border-radius: 12px;
            text-align: center;
            transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .contributor-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(9, 105, 218, 0.15);
            border-color: #0969da;
        }
        @media (prefers-color-scheme: dark) {
            .contributor-card {
                background: transparent;
                border-color: #ffffff;
                color: #f9fafb;
            }
            .contributor-card:hover {
                background: transparent;
                border-color: #3b82f6;
            }
        }
        .contributor-item { 
            display: flex; 
            align-items: center; 
            padding: 15px; 
            background: white;
            border-radius: 8px;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); 
        }
        .contributor-avatar { 
            width: 32px; 
            height: 32px; 
            border-radius: 50%; 
            margin-right: 12px; 
            background: #3b82f6; 
        }
        .contributor-info { 
            flex: 1; 
        }
        .contributor-name { 
            font-weight: bold;
            color: #24292f; 
            margin-bottom: 5px; 
        }
        .contributor-contribs { 
            color: #656d76; 
            font-size: 0.9em; 
        }
        .status-indicator { 
            display: inline-block; 
            width: 8px; 
            height: 8px; 
            border-radius: 50%; 
            margin-right: 8px; 
        }
        .status-success { background: #48bb78; }
        .status-warning { background: #ed8936; }
        .status-info { background: #4299e1; }
        .footer { 
            text-align: center; 
            padding: 30px; 
            background: #f7fafc; 
            color: #718096; 
            border-top: 1px solid #e2e8f0; 
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>GitHub Insights Report</h1>
            <div class="repo-info">
                <strong><i class="fas fa-code-branch"></i> Repository:</strong> ${repoFullName}<br>
                <strong><i class="fas fa-calendar"></i> Generated:</strong> ${new Date().toLocaleString()}
            </div>
        </div>
        
        <div class="content">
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
                    <p><strong>Created:</strong> ${new Date(
                      data.repository.createdAt
                    ).toLocaleDateString()}</p>
                    <p><strong>Last Updated:</strong> ${new Date(
                      data.repository.updatedAt
                    ).toLocaleDateString()}</p>
            </div>
            
                <div class="metric-card">
                    <h3><i class="fas fa-star"></i> Repository Stats</h3>
                    <p><strong>Stars:</strong> <span class="number">${
                      data.repository.stars
                    }</span></p>
                    <p><strong>Forks:</strong> <span class="number">${
                      data.repository.forks
                    }</span></p>
                    <p><strong>Open Issues:</strong> <span class="number">${
                      data.repository.openIssues
                    }</span></p>
                    <p><strong>Watchers:</strong> <span class="number">${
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
                </div>
            </div>
            
            <div class="chart-container">
                <h3><i class="fas fa-chart-line"></i> Commit Activity (Last 30 Days)</h3>
                <p><strong>Total Commits:</strong> <span class="number">${totalCommits}</span></p>
                <p><strong>Active Days:</strong> <span class="number">${activeDays}</span></p>
                <p><strong>Average Commits per Day:</strong> <span class="number">${avgCommitsPerDay.toFixed(
                  2
                )}</span></p>
                <p><strong>Commit Frequency:</strong> ${commitFrequency}</p>
                <canvas id="commitChart" width="400" height="200"></canvas>
            </div>
            
            <div class="chart-grid">
                <div class="chart-wrapper">
                    <h3><i class="fas fa-chart-pie"></i> Issues & PRs Overview</h3>
                    <canvas id="issuesChart" width="400" height="300"></canvas>
                    </div>
                <div class="chart-wrapper">
                    <h3><i class="fas fa-chart-bar"></i> Top Contributors</h3>
                    <canvas id="contributorsChart" width="400" height="300"></canvas>
                    </div>
                </div>
                
                    <div class="chart-container">
                <h3><i class="fas fa-users"></i> Top Contributors</h3>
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
        
        <div class="footer">
            <p><i class="fas fa-code"></i> Generated by GitHub Insights Dashboard for VS Code</p>
            <p><i class="fas fa-calendar"></i> Report generated on ${new Date().toLocaleString()}</p>
        </div>
    </div>
    
    <script>
        // Wait for Chart.js to load
        function initCharts() {
            if (typeof Chart === 'undefined') {
                console.warn('Chart.js not loaded, retrying...');
                setTimeout(initCharts, 100);
                return;
            }
            
            console.log('Initializing charts...');
            
            // Commit frequency chart
        const commitCtx = document.getElementById('commitChart').getContext('2d');
        new Chart(commitCtx, {
            type: 'line',
            data: {
                    labels: ${JSON.stringify(commitData.map(([date]) => date))},
                datasets: [{
                    label: 'Commits',
                        data: ${JSON.stringify(
                          commitData.map(([, count]) => count)
                        )},
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4,
                        fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                    aspectRatio: 2,
                plugins: {
                        title: {
                            display: true,
                            text: 'Daily Commit Activity'
                    }
                },
                scales: {
                    y: {
                            beginAtZero: true
                    }
                }
            }
        });
        
            // Issues & PRs pie chart
        const issuesCtx = document.getElementById('issuesChart').getContext('2d');
        new Chart(issuesCtx, {
            type: 'doughnut',
            data: {
                    labels: ${JSON.stringify(
                      issuesAndPRsData.map((item) => item.label)
                    )},
                datasets: [{
                        data: ${JSON.stringify(
                          issuesAndPRsData.map((item) => item.value)
                        )},
                        backgroundColor: ${JSON.stringify(
                          issuesAndPRsData.map((item) => item.color)
                        )}
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                    aspectRatio: 1,
                plugins: {
                        title: {
                            display: true,
                            text: 'Issues & PRs Distribution'
                    }
                }
            }
        });
        
            // Contributors bar chart
        const contributorsCtx = document.getElementById('contributorsChart').getContext('2d');
        new Chart(contributorsCtx, {
            type: 'bar',
            data: {
                    labels: ${JSON.stringify(
                      contributorData
                        .slice(0, 10)
                        .map((contrib) => contrib.login)
                    )},
                datasets: [{
                    label: 'Contributions',
                        data: ${JSON.stringify(
                          contributorData
                            .slice(0, 10)
                            .map((contrib) => contrib.contributions)
                        )},
                        backgroundColor: '#3b82f6',
                        borderColor: '#2563eb',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                    aspectRatio: 1.5,
                plugins: {
                        title: {
                            display: true,
                            text: 'Top Contributors'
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
        
        // Initialize charts when page loads
        document.addEventListener('DOMContentLoaded', initCharts);
    </script>
</body>
</html>`;
    }

  private static generateCSV(data: ProcessedRepositoryData): string {
    const escapeCsv = (value: string | number): string => {
      const str = String(value);
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows: string[] = [];

    // Repository Information
    rows.push("Repository Information");
    rows.push("Field,Value");
    rows.push(`Repository,${escapeCsv(data.repository.fullName)}`);
    rows.push(
      `Description,${escapeCsv(
        data.repository.description || "No description"
      )}`
    );
    rows.push(`Language,${escapeCsv(data.repository.language)}`);
    rows.push(`Default Branch,${escapeCsv(data.repository.defaultBranch)}`);
    rows.push(`Stars,${escapeCsv(data.repository.stars)}`);
    rows.push(`Forks,${escapeCsv(data.repository.forks)}`);
    rows.push(`Open Issues,${escapeCsv(data.repository.openIssues)}`);
    rows.push(`Watchers,${escapeCsv(data.repository.watchers)}`);
    rows.push(
      `Created,${escapeCsv(new Date(data.repository.createdAt).toISOString())}`
    );
    rows.push(
      `Updated,${escapeCsv(new Date(data.repository.updatedAt).toISOString())}`
    );
    rows.push("");

    // Issue Statistics
    rows.push("Issue Statistics");
    rows.push("Type,Count");
    rows.push(`Open Issues,${escapeCsv(data.issueStats.open)}`);
    rows.push(`Closed Issues,${escapeCsv(data.issueStats.closed)}`);
    rows.push(
      `Average Resolution Time (days),${escapeCsv(
        data.issueStats.averageResolutionTime
      )}`
    );
    rows.push("");

    // Pull Request Statistics
    rows.push("Pull Request Statistics");
    rows.push("Type,Count");
    rows.push(`Open PRs,${escapeCsv(data.prStats.open)}`);
    rows.push(`Merged PRs,${escapeCsv(data.prStats.merged)}`);
    rows.push(
      `Average Review Time (days),${escapeCsv(data.prStats.averageReviewTime)}`
    );
    rows.push("");

    // Contributor Statistics
    rows.push("Contributor Statistics");
    rows.push("Total Contributors,Bus Factor");
    rows.push(
      `${escapeCsv(data.contributorStats.total)},${escapeCsv(
        data.contributorStats.busFactor
      )}`
    );
    rows.push("");

    // Top Contributors
    rows.push("Top Contributors");
    rows.push("Username,Contributions,Avatar URL");
    data.contributorStats.topContributors.forEach((contrib) => {
      rows.push(
        `${escapeCsv(contrib.login)},${escapeCsv(
          contrib.contributions
        )},${escapeCsv(contrib.avatar)}`
      );
    });
    rows.push("");

    // Commit Activity (Last 30 days)
    rows.push("Commit Activity (Last 30 Days)");
    rows.push("Date,Commits");
    const commitEntries = Object.entries(data.commitFrequency)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30);
    commitEntries.forEach(([date, count]) => {
      rows.push(`${escapeCsv(date)},${escapeCsv(count)}`);
    });

    return rows.join("\n");
    }
}
