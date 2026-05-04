import { useState, useEffect } from 'react';
import { seasonalityApi } from '../../api/seasonalityApi';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './SeasonalityPanel.css';

export default function SeasonalityPanel({ state, district }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchSeasonality = async () => {
            if (!state || !district) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const result = await seasonalityApi.getSeasonality(state, district);
                setData(result);
            } catch (err) {
                console.error('Error fetching seasonality:', err);
                setError('Failed to load seasonality analysis');
            } finally {
                setLoading(false);
            }
        };

        fetchSeasonality();
    }, [state, district]);

    if (!state || !district) {
        return (
            <div className="seasonality-panel">
                <h2>📅 Seasonality Analysis</h2>
                <p className="info-message">Select a state and district to view seasonal patterns</p>
            </div>
        );
    }

    if (loading) return <div className="seasonality-panel"><div className="loading-spinner">Analyzing patterns...</div></div>;
    if (error) return <div className="seasonality-panel"><div className="error-message">{error}</div></div>;
    if (!data || !data.decomposition) return null;

    const { decomposition, peak_analysis, insights, staff_planning, summary } = data;

    // Prepare chart data
    const chartData = decomposition.dates?.map((date, idx) => ({
        date,
        trend: decomposition.trend[idx],
        seasonal: decomposition.seasonal[idx],
        residual: decomposition.residual[idx]
    })) || [];

    const peakMonths = peak_analysis?.peak_months || [];
    const monthlyAvg = peak_analysis?.monthly_averages || {};

    return (
        <div className="seasonality-panel">
            <div className="panel-header">
                <h2>📅 Seasonality Analysis & Staff Planning</h2>
                <div className="summary-badge">
                    <span>{summary?.peak_demand_increase || 'N/A'} Peak Increase</span>
                </div>
            </div>

            {/* Key Insights */}
            {insights && insights.length > 0 && (
                <div className="insights-section">
                    <h3>🔍 Key Insights</h3>
                    <ul className="insights-list">
                        {insights.map((insight, idx) => (
                            <li key={idx}>{insight}</li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Time Series Decomposition Chart */}
            {chartData.length > 0 && (
                <div className="chart-section">
                    <h3>Time Series Decomposition</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                            <XAxis dataKey="date" stroke="rgba(255,255,255,0.6)" />
                            <YAxis stroke="rgba(255,255,255,0.6)" />
                            <Tooltip
                                contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)' }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="trend" stroke="#8b5cf6" strokeWidth={2} name="Trend" />
                            <Line type="monotone" dataKey="seasonal" stroke="#10b981" strokeWidth={2} name="Seasonal" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            )}

            {/* Peak Months Heatmap */}
            <div className="peak-months-section">
                <h3>📊 Monthly Demand Pattern</h3>
                <div className="months-grid">
                    {Object.entries(monthlyAvg).map(([month, value]) => {
                        const isPeak = peakMonths.includes(month);
                        const intensity = value / Math.max(...Object.values(monthlyAvg));

                        return (
                            <div
                                key={month}
                                className={`month-card ${isPeak ? 'peak' : ''}`}
                                style={{
                                    background: `rgba(139, 92, 246, ${intensity * 0.6})`,
                                    border: isPeak ? '2px solid #8b5cf6' : '1px solid rgba(255,255,255,0.1)'
                                }}
                            >
                                <div className="month-name">{month}</div>
                                <div className="month-value">{value.toLocaleString()}</div>
                                {isPeak && <div className="peak-badge">PEAK</div>}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Staff Planning Calendar */}
            {staff_planning && (
                <div className="staff-planning-section">
                    <h3>👥 Staff Planning Recommendations</h3>
                    <div className="planning-grid">
                        {Object.entries(staff_planning).map(([month, plan]) => (
                            <div key={month} className={`planning-card ${plan.status.toLowerCase().replace('_', '-')}`}>
                                <div className="planning-header">
                                    <span className="month">{month}</span>
                                    <span className={`status-badge ${plan.priority.toLowerCase()}`}>
                                        {plan.priority}
                                    </span>
                                </div>
                                <div className="planning-details">
                                    <div className="multiplier">
                                        <span className="label">Staff:</span>
                                        <span className="value">{plan.staff_multiplier}x</span>
                                    </div>
                                    <div className="multiplier">
                                        <span className="label">Booths:</span>
                                        <span className="value">{plan.booth_multiplier}x</span>
                                    </div>
                                </div>
                                <div className="planning-action">{plan.action}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Summary Card */}
            {summary && (
                <div className="summary-card">
                    <h3>💡 Executive Summary</h3>
                    <div className="summary-grid">
                        <div className="summary-item">
                            <span className="label">Peak Demand Increase:</span>
                            <span className="value">{summary.peak_demand_increase}</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Extra Staff Needed:</span>
                            <span className="value">{summary.recommended_extra_staff}</span>
                        </div>
                        <div className="summary-item">
                            <span className="label">Cost Savings Potential:</span>
                            <span className="value">{summary.cost_savings_potential}</span>
                        </div>
                        <div className="summary-item full-width">
                            <span className="label">Key Action:</span>
                            <span className="value">{summary.key_action}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
