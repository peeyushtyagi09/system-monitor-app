import React, { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

const Battery = ({ battery, batteryHistory = [] }) => {
  const [history, setHistory] = useState([]);

  // Populate from DB history (handles either { percent } or { battery: { percent } } shapes)
  useEffect(() => {
    if (!Array.isArray(batteryHistory) || batteryHistory.length === 0) return;
    const mapped = batteryHistory.map((d) => {
      const percent = d.percent ?? d.battery?.percent ?? null;
      const ts = d.createdAt ?? d.time ?? d.timestamp ?? new Date();
      return { time: new Date(ts).toLocaleTimeString(), percent };
    }).filter(p => p.percent !== null);
    setHistory(mapped.slice(-30));
  }, [batteryHistory]);

  // Live updates appended to history
  useEffect(() => {
    if (battery?.percent === undefined || battery?.percent === null) return;
    setHistory((prev) => {
      const newData = [
        ...prev,
        { time: new Date().toLocaleTimeString(), percent: battery.percent },
      ];
      return newData.slice(-30);
    });
  }, [battery]);

  if (!battery) return <p className="text-gray-500">No battery info available</p>;

  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        Battery Information
      </h2>

      {/* Current Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Battery %</p>
          <p className={`text-lg font-semibold ${
            battery.percent < 20 ? "text-red-400" :
            battery.percent < 50 ? "text-yellow-400" : "text-green-400"
          }`}>
            {Number(battery.percent).toFixed(2)}%
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Charging</p>
          <p className="text-lg font-semibold">{battery.isCharging ? "Yes ⚡" : "No"}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">AC Connected</p>
          <p className="text-lg font-semibold">{battery.acConnected ? "Yes" : "No"}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">CycleCount</p>
          <p className="text-lg font-semibold">{battery.cycleCount ?? "N/A"}</p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="text-lg font-semibold mb-3">Battery % History</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" tick={{ fill: "#ccc", fontSize: 10 }} />
            <YAxis tick={{ fill: "#ccc" }} domain={[0, 100]} />
            <Tooltip contentStyle={{ backgroundColor: "#222", border: "none" }} labelStyle={{ color: "#fff" }} />
            <Line type="monotone" dataKey="percent" stroke="#10b981" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Battery;
