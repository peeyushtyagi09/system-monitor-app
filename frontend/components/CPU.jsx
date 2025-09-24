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

const CPU = ({ cpu, cpuHistory }) => {
  const [history, setHistory] = useState([]);

  // FIX: Use history from DB if provided
  useEffect(() => {
    if (cpuHistory?.length) {
      setHistory(cpuHistory.map(d => ({ time: new Date(d.createdAt).toLocaleTimeString(), load: d.cpu.cpuLoad })));
    }
  }, [cpuHistory]);

  // FIX: Add live update for new incoming CPU data
  useEffect(() => {
    if (cpu && cpu.cpuLoad !== undefined) {
      setHistory(prev => {
        const newData = [...prev, { time: new Date().toLocaleTimeString(), load: cpu.cpuLoad }];
        return newData.slice(-30); // keep last 30 points
      });
    }
  }, [cpu]); 
  // console.log(cpu) 

// console.log(cpuHistory.cpu.cpuLoad)
  if (!cpu) return <p className="text-gray-500">No CPU info available</p>;

  return (
    <div className="w-full max-w-3xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        CPU Information
      </h2>

      {/* Current stats */}
      <div className="grid grid-cols-2 gap-4 mb-6 ">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-110 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Load</p>
          <p className={`text-lg font-semibold ${cpu.cpuLoad > 80 ? "text-red-400" : "text-green-400"}`}>
            {cpu.cpuLoad?.toFixed(2)}%
          </p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-110 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Frequency</p>
          <p className="text-lg font-semibold">{cpu.cpuFrequency?.toFixed(2)} GHz</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl col-span-2 hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Temperature</p>
          <p className={`text-lg font-semibold ${cpu.temperature && cpu.temperature > 75 ? "text-red-400" : "text-blue-400"}`}>
          {cpu.temperature ? cpu.temperature.toFixed(2) + " °C" : "Not Supported"}
          </p>
        </div>
      </div>

      {/* Line Chart */}
      <div className="bg-gray-800 p-4 rounded-xl">
        <h3 className="text-lg font-semibold mb-3">CPU Load History</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
            <XAxis dataKey="time" tick={{ fill: "#ccc", fontSize: 10 }} />
            <YAxis tick={{ fill: "#ccc" }} domain={[0, 200]} />
            <Tooltip contentStyle={{ backgroundColor: "#222", border: "none" }} labelStyle={{ color: "#fff" }} />
            <Line type="monotone" dataKey="load" stroke="#3b82f6" strokeWidth={2} dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CPU;
