// src/components/SystemUsage.jsx
import React from "react";

const SystemUsage = ({ system }) => {
  if (!system) return <p className="text-gray-500">No system info available</p>;

  // Uptime → hours/minutes
  const uptimeHours = (system.uptime / 3600).toFixed(2);

  return (
    <div className="w-full max-w-2xl mx-auto bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-6">
      <h2 className="text-2xl font-bold mb-4 border-b border-gray-700 pb-2">
        System Usage
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Total Processes</p>
          <p className="text-lg font-semibold">{system.totalProcesses}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Running</p>
          <p className="text-lg font-semibold">{system.runningProcesses}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Sleeping</p>
          <p className="text-lg font-semibold">{system.sleepingProcesses}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Blocked</p>
          <p className="text-lg font-semibold">{system.blockedProcesses}</p>
        </div>

        <div className="bg-gray-800 p-4 rounded-xl col-span-2 hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300">
          <p className="text-sm text-gray-400">Uptime</p>
          <p className="text-lg font-semibold">{uptimeHours} hours</p>
        </div>
      </div>
    </div>
  );
};

export default SystemUsage;
