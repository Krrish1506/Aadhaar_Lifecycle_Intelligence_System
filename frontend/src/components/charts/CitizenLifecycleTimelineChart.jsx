// CitizenLifecycleTimelineChart.jsx
// --------------------------------------------------
// Visualizes Aadhaar lifecycle events over time
// Shows enrolment, updates, verification, approval

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from "recharts";

const CitizenLifecycleTimelineChart = ({ data }) => {
  if (!data || data.length === 0) {
    return <p>No lifecycle activity available yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="events"
          stroke="#1a237e"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default CitizenLifecycleTimelineChart;
