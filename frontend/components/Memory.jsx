import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const Memory = ({ memory, memoryHistory }) => {
  if (!memory) return <p className="text-gray-500">No memory info available</p>;

  // Convert bytes → GB
  const toGB = (val) => {
    if (typeof val !== "number" || isNaN(val)) return 0;
    return +(val / (1024 ** 3)).toFixed(2);
  };
  

  // % used
  const usedPercent = ((memory.used / memory.total) * 100).toFixed(2);

  // Prepare chart data
  const chartData =
  memoryHistory?.map((m, idx) => { 
    const free = m.memory.free;
    // console.log(toGB(m.memory.used));
    const used = m.memory.used;
    // console.log(toGB(m.memory.free)); 

    return {
      time: idx,
      used: toGB(used),
      free: toGB(free),
      
    };
    
  }) || [];



  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        Memory Information
      </h2>

      {/* Usage bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm text-gray-400 mb-1">
          <span>Used</span>
          <span>{usedPercent}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div
            className={`h-3 rounded-full ${
              usedPercent > 80 ? "bg-red-500" : "bg-green-500"
            }`}
            style={{ width: `${usedPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Current values */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Total RAM</p>
          <p className="text-lg font-semibold">{toGB(memory.total)} GB</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Free RAM</p>
          <p className="text-lg font-semibold">{toGB(memory.free)} GB</p>
        </div>
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Used RAM</p>
          <p className="text-lg font-semibold">{toGB(memory.used)} GB</p>
        </div>
      </div>

      {/* Line chart */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <p className="text-sm text-gray-400 mb-2">Usage Over Time (GB)</p>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis
              dataKey="time"
              stroke="#ccc"
              tick={{ fontSize: 12 }}
              label={{ value: "Samples", position: "insideBottom", offset: -5 }}
            />
            <YAxis
              stroke="#ccc"
              tick={{ fontSize: 12 }}
              label={{ value: "GB", angle: -90, position: "insideLeft" }}
            />
            <Tooltip
              contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
              labelStyle={{ color: "#ccc" }}
            />
            <Line
              type="monotone"
              dataKey="used"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Used RAM"
            />
            <Line
              type="monotone"
              dataKey="free"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Free RAM"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Memory;
