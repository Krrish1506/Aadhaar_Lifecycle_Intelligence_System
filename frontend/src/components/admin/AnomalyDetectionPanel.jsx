import { useState, useEffect } from 'react';
import { anomalyApi } from '../../api/anomalyApi';

export default function AnomalyDetectionPanel({ state, district }) {
    const [anomalies, setAnomalies] = useState([]);
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [minScore, setMinScore] = useState(0.5);
    const [regionalStats, setRegionalStats] = useState({
        total: 0,
        critical: 0,
        suspicious: 0,
        monitor: 0
    });

    useEffect(() => {
        const fetchAnomalies = async () => {
            if (!state || !district) {
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                const data = await anomalyApi.getAnomalies(state, district, minScore);
                setAnomalies(data.anomalies || []);
                setSummary(data.national_summary || null);

                // Set regional stats from data root
                setRegionalStats({
                    total: data.total_anomalies || 0,
                    critical: data.critical_count || 0,
                    suspicious: data.suspicious_count || 0,
                    monitor: data.monitor_count || 0
                });
            } catch (err) {
                console.error('Error fetching anomalies:', err);
                setError('Failed to load anomaly detection data');
            } finally {
                setLoading(false);
            }
        };

        fetchAnomalies();
    }, [state, district, minScore]);

    if (!state || !district) {
        return (
            <div className="glass-card rounded-3xl p-8 mb-12">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🚨 Fraud Detection & Anomaly Alerts</h2>
                <p className="text-center py-12 text-gray-600 dark:text-gray-400">Select a state and district to view anomaly detection results</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="glass-card rounded-3xl p-8 mb-12">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🚨 Fraud Detection & Anomaly Alerts</h2>
                <div className="text-center py-12 text-gray-600 dark:text-gray-400 animate-pulse">Analyzing patterns...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="glass-card rounded-3xl p-8 mb-12">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">🚨 Fraud Detection & Anomaly Alerts</h2>
                <div className="text-center py-12 px-6 bg-red-50 dark:bg-red-900/20 border-2 border-red-300 dark:border-red-500/50 rounded-2xl text-red-700 dark:text-red-300">{error}</div>
            </div>
        );
    }

    const highRisk = anomalies.filter(a => a.status === 'CRITICAL' || a.status === 'SUSPICIOUS');

    return (
        <div className="glass-card rounded-3xl p-8 mb-12">
            <div className="flex items-center justify-between mb-8 pb-4 border-b-2 border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">🚨 Fraud Detection & Anomaly Alerts</h2>
                <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                        Min Score:
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={minScore}
                            onChange={(e) => setMinScore(parseFloat(e.target.value))}
                            className="w-32"
                        />
                        <span className="min-w-[40px] text-right font-semibold text-gray-900 dark:text-white">
                            {(minScore * 100).toFixed(0)}%
                        </span>
                    </label>
                </div>
            </div>

            {/* High-Risk Alert Banner */}
            {highRisk.length > 0 && (
                <div className="flex items-center gap-4 p-5 mb-6 rounded-2xl bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/10 border-2 border-red-300 dark:border-red-500/50 animate-pulse">
                    <div className="text-4xl">⚠️</div>
                    <div>
                        <strong className="block text-lg font-bold text-red-900 dark:text-red-200 mb-1">
                            {highRisk.length} HIGH-RISK ANOMALIES DETECTED
                        </strong>
                        <p className="text-sm text-red-800 dark:text-red-300">
                            Immediate action required for {state} - {district}
                        </p>
                    </div>
                </div>
            )}

            {/* Summary Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="p-6 bg-white dark:bg-gray-800/50 rounded-2xl border-2 border-gray-200 dark:border-gray-700 text-center hover:transform hover:-translate-y-1 transition-all">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{regionalStats.total}</div>
                    <div className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">Regional Anomalies</div>
                </div>
                <div className="p-6 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/10 rounded-2xl border-2 border-red-300 dark:border-red-500/50 text-center hover:transform hover:-translate-y-1 transition-all">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{regionalStats.critical}</div>
                    <div className="text-sm font-medium text-red-700 dark:text-red-300 uppercase tracking-wide">Critical</div>
                </div>
                <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/10 rounded-2xl border-2 border-orange-300 dark:border-orange-500/50 text-center hover:transform hover:-translate-y-1 transition-all">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{regionalStats.suspicious}</div>
                    <div className="text-sm font-medium text-orange-700 dark:text-orange-300 uppercase tracking-wide">Suspicious</div>
                </div>
                <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10 rounded-2xl border-2 border-blue-300 dark:border-blue-500/50 text-center hover:transform hover:-translate-y-1 transition-all">
                    <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{regionalStats.monitor}</div>
                    <div className="text-sm font-medium text-blue-700 dark:text-blue-300 uppercase tracking-wide">Monitor</div>
                </div>
            </div>

            {/* Anomaly List */}
            {anomalies.length === 0 ? (
                <div className="text-center py-16 px-8 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/10 rounded-2xl border-2 border-green-300 dark:border-green-500/50">
                    <div className="text-6xl mb-4">✅</div>
                    <h3 className="text-2xl font-bold text-green-900 dark:text-green-200 mb-2">No Anomalies Detected</h3>
                    <p className="text-green-800 dark:text-green-300">All patterns appear normal for {state} - {district}</p>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {anomalies.map((anomaly, idx) => (
                        <div
                            key={idx}
                            className={`p-6 rounded-2xl border-l-4 transition-all hover:transform hover:translate-x-1 ${anomaly.status === 'CRITICAL'
                                ? 'bg-gradient-to-r from-red-50 to-white dark:from-red-900/10 dark:to-gray-800/50 border-red-500'
                                : anomaly.status === 'SUSPICIOUS'
                                    ? 'bg-gradient-to-r from-orange-50 to-white dark:from-orange-900/10 dark:to-gray-800/50 border-orange-500'
                                    : 'bg-gradient-to-r from-blue-50 to-white dark:from-blue-900/10 dark:to-gray-800/50 border-blue-500'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                                        {anomaly.state} - {anomaly.district}
                                    </h4>
                                    <span
                                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${anomaly.status === 'CRITICAL'
                                            ? 'bg-red-100 dark:bg-red-900/30 text-red-900 dark:text-red-200 border border-red-300 dark:border-red-500'
                                            : anomaly.status === 'SUSPICIOUS'
                                                ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:text-orange-200 border border-orange-300 dark:border-orange-500'
                                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-200 border border-blue-300 dark:border-blue-500'
                                            }`}
                                    >
                                        {anomaly.status}
                                    </span>
                                </div>
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                    {(anomaly.anomaly_score * 100).toFixed(0)}%
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-3 mb-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                                <div>
                                    <span className="block text-xs font-medium text-gray-600 dark:text-gray-400 uppercase mb-1">Update Rate:</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{anomaly.update_rate.toFixed(2)}x</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-medium text-gray-600 dark:text-gray-400 uppercase mb-1">Bio/Demo Ratio:</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{anomaly.bio_demo_ratio.toFixed(2)}</span>
                                </div>
                                <div>
                                    <span className="block text-xs font-medium text-gray-600 dark:text-gray-400 uppercase mb-1">Total Activity:</span>
                                    <span className="text-lg font-bold text-gray-900 dark:text-white">{anomaly.total_activity.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border-l-4 border-blue-500">
                                <strong className="block text-sm font-bold text-gray-900 dark:text-white mb-2">🔍 Reason:</strong>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{anomaly.reason}</p>
                            </div>

                            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-xl border-l-4 border-green-500">
                                <strong className="block text-sm font-bold text-gray-900 dark:text-white mb-2">📋 Recommended Action:</strong>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{anomaly.recommendation}</p>
                            </div>

                            <div className="flex gap-3 flex-wrap">
                                <button className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all">
                                    Audit Logs
                                </button>
                                <button className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all">
                                    Investigate
                                </button>
                                <button className="px-4 py-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-300 dark:border-gray-600 rounded-lg font-medium hover:shadow-lg hover:-translate-y-0.5 transition-all">
                                    Generate Report
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Top States with Anomalies (National Summary) */}
            {summary && summary.top_states && summary.top_states.length > 0 && (
                <div className="mt-8 pt-6 border-t-2 border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">📊 Top States with Anomalies (National)</h3>
                    <div className="flex flex-col gap-2">
                        {summary.top_states.map((item, idx) => (
                            <div
                                key={idx}
                                className="flex justify-between items-center p-4 bg-white dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 hover:transform hover:translate-x-1 transition-all"
                            >
                                <span className="font-medium text-gray-900 dark:text-white">{item.state}</span>
                                <span className="text-sm font-bold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-lg">
                                    {item.count} anomalies
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
