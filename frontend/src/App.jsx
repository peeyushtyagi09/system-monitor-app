// src/App.jsx
import React, { useEffect, useState } from "react";
import "@copilotkit/react-ui/styles.css";
import { CopilotPopup } from "@copilotkit/react-ui";
import { useCopilotReadable } from "@copilotkit/react-core";

import { Menu, X } from "lucide-react"; // ✅ icons
import api from "../api/api";
import CPU from "../components/CPU";
import Memory from "../components/Memory";
import Disk from "../components/Disk";
import Network from "../components/Network";
import Battery from "../components/Battery";
import SystemUsage from "../components/System";
import SystemActions from "../components/Systemaction";
import ProcessTable from "../components/Processes";

const App = () => {
  const [sysInfo, setSysInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("CPU");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [cpuHistory, setCpuHistory] = useState([]);
  const [memoryHistory, setMemoryHistory] = useState([]);
  const [diskHistory, setDiskHistory] = useState([]);
  const [networkHistory, setNetworkHistory] = useState([]);
  const [batteryHistory, setBatteryHistory] = useState([]);
  const [notified, setNotified] = useState({ cpuLoad: false, cpuTemp: false });

  const fetchSysInfo = async () => {
    try {
      const res = await api.get("/info");
      const info = res.data.info;
      setSysInfo(info);

      // threshold checks...
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch system info");
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const [cpuRes, memRes, diskRes, netRes, batRes] = await Promise.all([
        api.get("/info/cpu/history"),
        api.get("/info/memory/history"),
        api.get("/info/disk/history"),
        api.get("/info/network/history"),
        api.get("/info/battery/history"),
      ]);
      setCpuHistory(cpuRes.data);
      setMemoryHistory(memRes.data);
      setDiskHistory(diskRes.data);
      setNetworkHistory(netRes.data);
      setBatteryHistory(batRes.data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  useEffect(() => {
    fetchSysInfo();
    fetchHistory();
    const interval = setInterval(() => {
      fetchSysInfo();
      fetchHistory();
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useCopilotReadable({
    description: "Live system monitoring metrics and historical data",
    value: { sysInfo, cpuHistory, memoryHistory, diskHistory, networkHistory, batteryHistory },
  });

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">{error}</p>;

  const renderContent = () => {
    switch (activeTab) {
      case "CPU": return <CPU cpu={sysInfo?.cpu} cpuHistory={cpuHistory} />;
      case "Memory": return <Memory memory={sysInfo?.memory} memoryHistory={memoryHistory} />;
      case "Disk": return <Disk disk={sysInfo?.disk} diskHistory={diskHistory} />;
      case "Network": return <Network network={sysInfo?.network} networkHistory={networkHistory} />;
      case "Battery": return <Battery battery={sysInfo?.battery} batteryHistory={batteryHistory} />;
      case "System": return <SystemUsage system={sysInfo?.system} />;
      case "processes": return <ProcessTable processes={sysInfo?.processes} backgroundProcesses={sysInfo?.backgroundProcesses} />;
      case "SystemActions": return <SystemActions />;
      default: return <p>Select a category</p>;
    }
  };

  const tabs = ["CPU", "Memory", "Disk", "Network", "Battery", "System", "SystemActions", "processes"];

  return (
    <div className="flex h-screen bg-gray-950 text-white">
      {/* Mobile toggle */}
      <button
        className="absolute top-4 left-4 md:hidden z-50 p-2 bg-gray-800 rounded-lg"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 w-60 bg-gray-900 p-4 border-r border-gray-800 transform transition-transform duration-300 z-40
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 md:static md:flex-shrink-0`}
      >
        <h1 className="text-xl font-bold mb-6">System Monitor</h1>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setSidebarOpen(false); // close on mobile
            }}
            className={`w-full text-left px-3 py-2 rounded-md mb-2 transition ${
              activeTab === tab ? "bg-blue-600 text-white" : "bg-gray-800 hover:bg-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto">{renderContent()}</div>

      <CopilotPopup
        instructions="You are assisting the user as best as you can."
        labels={{ title: "Popup Assistant", initial: "Need any help?" }}
      />
    </div>
  );
};

export default App;
