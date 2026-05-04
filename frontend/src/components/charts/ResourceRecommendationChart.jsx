import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';

const ResourceRecommendationChart = () => {
  const [resourceData, setResourceData] = useState([]);

  useEffect(() => {
    // Simulate API call for resource data
    const fetchResourceData = async () => {
      const mockData = [
        { 
          resource: 'Enrollment Booths', 
          current: 8500, 
          required: 12000,
          gap: 3500
        },
        { 
          resource: 'Verification Stations', 
          current: 15000, 
          required: 18000,
          gap: 3000
        },
        { 
          resource: 'Biometric Devices', 
          current: 25000, 
          required: 32000,
          gap: 7000
        },
        { 
          resource: 'Operators', 
          current: 42000, 
          required: 55000,
          gap: 13000
        },
        { 
          resource: 'Support Staff', 
          current: 8500, 
          required: 11000,
          gap: 2500
        },
      ];
      setResourceData(mockData);
    };

    fetchResourceData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm text-blue-600">
              Current: {data.current.toLocaleString()}
            </p>
            <p className="text-sm text-green-600">
              Required: {data.required.toLocaleString()}
            </p>
            <p className="text-sm font-medium text-red-600">
              Gap: {data.gap.toLocaleString()} ({Math.round((data.gap / data.required) * 100)}%)
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={resourceData}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="resource" 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
          angle={-45}
          textAnchor="end"
          height={80}
        />
        <YAxis 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
          tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        <Bar 
          dataKey="current" 
          name="Current Infrastructure" 
          radius={[4, 4, 0, 0]}
          fill="#3b82f6"
        />
        <Bar 
          dataKey="required" 
          name="Recommended Infrastructure" 
          radius={[4, 4, 0, 0]}
          fill="#10b981"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ResourceRecommendationChart;