// src/components/Network.jsx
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

const Network = ({ network, networkHistory }) => {
  if (!network)
    return <p className="text-gray-500">No network info available</p>;

  // Convert bytes → MB, speed → KB/s
  const toMB = (val) => (val / 1e6).toFixed(2);
  const toKBs = (val) => (val / 1e3).toFixed(2);

  // Prepare chart data (download + upload speed over time)
  const chartData =
  networkHistory?.map((n, idx) => ({
    time: idx, // or use new Date(n.createdAt).toLocaleTimeString()
    download: Number(toKBs(n.network.rxSec)),
    upload: Number(toKBs(n.network.txSec)),
  })) || [];
    // console.log(networkHistory.network.rxSec);
  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        Network Information
      </h2>

      {/* Current Values */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Interface</p>
          <p className="text-lg font-semibold">{network.interface}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Connections</p>
          <p className="text-lg font-semibold">{network.connections}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Received</p>
          <p className="text-lg font-semibold">{toMB(network.rxBytes)} MB</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Transmitted</p>
          <p className="text-lg font-semibold">{toMB(network.txBytes)} MB</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Download Speed</p>
          <p className="text-lg font-semibold">{toKBs(network.rxSec)} KB/s</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Upload Speed</p>
          <p className="text-lg font-semibold">{toKBs(network.txSec)} KB/s</p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <p className="text-sm text-gray-400 mb-2">Speed Over Time (KB/s)</p>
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
              dataKey="download"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              name="Download"
            />
            <Line
              type="monotone"
              dataKey="upload"
              stroke="#10b981"
              strokeWidth={2}
              dot={false}
              name="Upload"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Network;
