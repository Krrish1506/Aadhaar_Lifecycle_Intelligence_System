import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';

const DemandForecastChart = () => {
  const [forecastData, setForecastData] = useState([]);

  useEffect(() => {
    // Simulate API call for forecast data
    const fetchForecastData = async () => {
      // In production, this would be an API call
      const mockData = [
        { month: 'Jan', forecast: 1250000, actual: 1180000, capacity: 1500000 },
        { month: 'Feb', forecast: 1300000, actual: 1270000, capacity: 1500000 },
        { month: 'Mar', forecast: 1350000, actual: 1320000, capacity: 1500000 },
        { month: 'Apr', forecast: 1400000, actual: null, capacity: 1500000 },
        { month: 'May', forecast: 1450000, actual: null, capacity: 1500000 },
        { month: 'Jun', forecast: 1500000, actual: null, capacity: 1500000 },
      ];
      setForecastData(mockData);
    };

    fetchForecastData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value?.toLocaleString() || 'N/A'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={forecastData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="month" 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
          tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        {/* Capacity Line */}
        <Line
          type="monotone"
          dataKey="capacity"
          stroke="#9ca3af"
          strokeWidth={2}
          strokeDasharray="5 5"
          name="System Capacity"
          dot={false}
        />
        
        {/* Forecast Area */}
        <Area
          type="monotone"
          dataKey="forecast"
          stackId="1"
          stroke="#4f46e5"
          fill="#4f46e5"
          fillOpacity={0.1}
          strokeWidth={3}
          name="Forecasted Demand"
        />
        
        {/* Actual Line */}
        <Line
          type="monotone"
          dataKey="actual"
          stroke="#10b981"
          strokeWidth={3}
          name="Actual Demand"
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default DemandForecastChart;