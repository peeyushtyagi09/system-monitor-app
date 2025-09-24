// src/components/Disk.jsx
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

const Disk = ({ disk, diskHistory }) => {
  // console.log(diskHistory)
  if (!disk) return <p className="text-gray-500">No disk info available</p>;

  const usedPercent = disk.usagePercent?.toFixed(2) ?? 0;

  // Prepare chart data (read + write speeds)
  const chartData =
    diskHistory?.map((d, idx) => ({
      time: idx,
      read: d.disk?.readSpeed?.toFixed(2),
      write: d.disk?.writeSpeed?.toFixed(2),
      
    })) || [];
  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        Disk / Storage Information
      </h2>

      {/* Usage Bar */}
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

      {/* Disk Details */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Usage %</p>
          <p className="text-lg font-semibold">{usedPercent}%</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Read Speed</p>
          <p className="text-lg font-semibold">
            {disk.readSpeed?.toFixed(2)} ops/sec
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Write Speed</p>
          <p className="text-lg font-semibold">
            {disk.writeSpeed?.toFixed(2)} ops/sec
          </p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-gray-800 p-4 rounded-xl ">
        <p className="text-sm text-gray-400 mb-2">Read/Write Speeds Over Time</p>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" stroke="#ccc" tick={{ fontSize: 12 }} />
            <YAxis stroke="#ccc" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ backgroundColor: "#1f2937", border: "none" }}
              labelStyle={{ color: "#ccc" }}
            />
            <Line
              type="monotone"
              dataKey="read"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Read Speed"
            />
            <Line
              type="monotone"
              dataKey="write"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Write Speed"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Disk;
