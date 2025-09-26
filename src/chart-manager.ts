export interface ChartData {
    labels: string[];
    datasets: {
        label: string;
        data: number[];
        backgroundColor?: string | string[];
        borderColor?: string | string[];
        borderWidth?: number;
        fill?: boolean;
        tension?: number;
    }[];
}

// Modern Semantic Color Palette
const chartColors = {
    primary: 'rgba(37, 99, 235, 0.8)',      // Blue 600
    primaryLight: 'rgba(37, 99, 235, 0.1)', // Blue 600 light
    success: 'rgba(22, 163, 74, 0.8)',      // Green 600
    successLight: 'rgba(22, 163, 74, 0.1)', // Green 600 light
    danger: 'rgba(220, 38, 38, 0.8)',       // Red 600
    dangerLight: 'rgba(220, 38, 38, 0.1)',  // Red 600 light
    warning: 'rgba(245, 158, 11, 0.8)',     // Amber 500
    warningLight: 'rgba(245, 158, 11, 0.1)', // Amber 500 light
    info: 'rgba(14, 165, 233, 0.8)',        // Cyan 500
    infoLight: 'rgba(14, 165, 233, 0.1)',   // Cyan 500 light
    purple: 'rgba(139, 92, 246, 0.8)',      // Purple 500
    orange: 'rgba(249, 115, 22, 0.8)',      // Orange 500
    gold: 'rgba(255, 215, 0, 0.8)',         // Gold for stars
    goldLight: 'rgba(255, 215, 0, 0.1)'     // Gold light
};

export interface CommitFrequencyData {
    dates: string[];
    counts: number[];
}

export class ChartManager {
    static generateCommitFrequencyChart(commitFrequency: { [date: string]: number }): ChartData {
        const sortedEntries = Object.entries(commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b));
        
        return {
            labels: sortedEntries.map(([date]) => date),
        datasets: [{
            label: 'Commits',
            data: sortedEntries.map(([, count]) => count),
            backgroundColor: chartColors.primaryLight,
            borderColor: chartColors.primary,
            borderWidth: 3,
            fill: true,
            tension: 0.4
        }]
        };
    }

    static generateIssuePRChart(issueStats: any, prStats: any): ChartData {
        return {
            labels: ['Open Issues', 'Closed Issues', 'Open PRs', 'Merged PRs'],
            datasets: [{
                label: 'Count',
                data: [
                    issueStats.open,
                    issueStats.closed,
                    prStats.open,
                    prStats.merged
                ],
                backgroundColor: [
                    chartColors.danger,      // Open Issues - Red
                    chartColors.success,     // Closed Issues - Green
                    chartColors.warning,     // Open PRs - Amber
                    chartColors.primary      // Merged PRs - Blue
                ],
                borderColor: [
                    chartColors.danger,
                    chartColors.success,
                    chartColors.warning,
                    chartColors.primary
                ],
                borderWidth: 1
            }]
        };
    }

    static generateContributorChart(contributors: Array<{ login: string; contributions: number }>): ChartData {
        const top10 = contributors.slice(0, 10);
        
        return {
            labels: top10.map(c => c.login),
            datasets: [{
                label: 'Contributions',
                data: top10.map(c => c.contributions),
                backgroundColor: chartColors.info,
                borderColor: chartColors.info,
                borderWidth: 2
            }]
        };
    }

    static generateLanguageChart(language: string, stars: number, forks: number): ChartData {
        return {
            labels: ['Stars', 'Forks'],
            datasets: [{
                label: 'Count',
                data: [stars, forks],
                backgroundColor: [
                    chartColors.gold,        // Stars - Gold
                    chartColors.primary      // Forks - Blue
                ],
                borderColor: [
                    chartColors.gold,
                    chartColors.primary
                ],
                borderWidth: 2
            }]
        };
    }

    static generateActivityHeatmap(commitFrequency: { [date: string]: number }): { 
        data: Array<{ date: string; count: number; level: number }>;
        maxCount: number;
    } {
        const sortedEntries = Object.entries(commitFrequency)
            .sort(([a], [b]) => a.localeCompare(b));
        
        const maxCount = Math.max(...Object.values(commitFrequency));
        
        return {
            data: sortedEntries.map(([date, count]) => ({
                date,
                count,
                level: Math.ceil((count / maxCount) * 4) // 0-4 levels
            })),
            maxCount
        };
    }
}
