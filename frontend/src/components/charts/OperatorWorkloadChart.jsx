import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from 'recharts';

const OperatorWorkloadChart = () => {
  const [workloadData, setWorkloadData] = useState([]);

  useEffect(() => {
    // Simulate API call for workload data
    const fetchWorkloadData = async () => {
      const mockData = [
        { hour: '08:00', workload: 45, stress: 30, capacity: 100 },
        { hour: '09:00', workload: 65, stress: 45, capacity: 100 },
        { hour: '10:00', workload: 85, stress: 65, capacity: 100 },
        { hour: '11:00', workload: 95, stress: 80, capacity: 100 },
        { hour: '12:00', workload: 75, stress: 60, capacity: 100 },
        { hour: '13:00', workload: 60, stress: 45, capacity: 100 },
        { hour: '14:00', workload: 80, stress: 65, capacity: 100 },
        { hour: '15:00', workload: 90, stress: 75, capacity: 100 },
        { hour: '16:00', workload: 85, stress: 70, capacity: 100 },
        { hour: '17:00', workload: 70, stress: 55, capacity: 100 },
      ];
      setWorkloadData(mockData);
    };

    fetchWorkloadData();
  }, []);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm" style={{ color: '#4f46e5' }}>
              Workload: {payload[0].value}%
            </p>
            <p className="text-sm" style={{ color: '#ef4444' }}>
              Stress Level: {payload[1].value}%
            </p>
            <p className="text-sm text-gray-600">
              Capacity: {payload[2].value}%
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart
        data={workloadData}
        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="hour" 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
        />
        <YAxis 
          stroke="#6b7280"
          tick={{ fill: '#6b7280' }}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend />
        
        {/* Stress Threshold Line */}
        <ReferenceLine 
          y={75} 
          stroke="#ef4444" 
          strokeDasharray="3 3"
          label={{ 
            value: 'High Stress', 
            position: 'insideTopRight',
            fill: '#ef4444',
            fontSize: 12
          }}
        />
        
        {/* Workload Area */}
        <Area
          type="monotone"
          dataKey="workload"
          stackId="1"
          stroke="#4f46e5"
          fill="#4f46e5"
          fillOpacity={0.3}
          strokeWidth={2}
          name="Workload %"
        />
        
        {/* Stress Area */}
        <Area
          type="monotone"
          dataKey="stress"
          stackId="2"
          stroke="#ef4444"
          fill="#ef4444"
          fillOpacity={0.1}
          strokeWidth={2}
          name="Stress Level %"
        />
        
        {/* Capacity Line */}
        <Area
          type="monotone"
          dataKey="capacity"
          stroke="#9ca3af"
          fill="none"
          strokeWidth={1}
          strokeDasharray="5 5"
          name="Maximum Capacity"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default OperatorWorkloadChart;