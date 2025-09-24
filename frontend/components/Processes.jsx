// src/components/Processes.jsx
import React, { useState } from "react";
import api from "../api/api";
import { Loader2, Trash2, X } from "lucide-react";

const ProcessTable = ({ processes = [], backgroundProcesses = [], onRefresh }) => {
  const [visibleCount, setVisibleCount] = useState(20);
  const [selectedProc, setSelectedProc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Search states
  const [searchRunning, setSearchRunning] = useState("");
  const [searchBackground, setSearchBackground] = useState("");

  const handleLoadMore = () => setVisibleCount((prev) => prev + 20);

  const extractPid = (proc) => {
    const pid = proc?.pid ?? proc?.PID ?? proc?.Id ?? proc?.Pid ?? proc?.id;
    return Number(pid);
  };

  const handleTerminate = async () => {
    if (!selectedProc) return;
    const pid = extractPid(selectedProc);
    if (!pid || Number.isNaN(pid)) {
      alert("Invalid PID " + JSON.stringify(selectedProc));
      return;
    }
    try {
      setLoading(true);
      // Send as JSON object
      const res = await api.post("actions/kill", { pid }); 
      alert(`Terminated ${selectedProc.Name || selectedProc.name} PID: ${pid} Result: ${res.data.result}`);
      setSelectedProc(null);
      setConfirmOpen(false);
      if (typeof onRefresh === "function") onRefresh();
    } catch (err) {
      console.error(err);
      alert("Failed to terminate: " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  

  // Filter processes
  const filteredRunning = processes.filter((p) =>
    (p.Name || p.name || "")
      .toLowerCase()
      .includes(searchRunning.toLowerCase())
  );

  const filteredBackground = (backgroundProcesses || []).filter((p) =>
    (p.Name || p.name || "")
      .toLowerCase()
      .includes(searchBackground.toLowerCase())
  );

  const visibleBackground = filteredBackground.slice(0, visibleCount);

  return (
    <div className="p-6 w-full max-w-6xl mx-auto bg-gray-900 text-white rounded-2xl shadow-xl mt-6 space-y-10">
      {/* Confirm Terminate Modal */}
      {confirmOpen && selectedProc && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
          <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full shadow-lg border border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white">
                Confirm Termination
              </h3>
              <button
                onClick={() => setConfirmOpen(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-300 mb-6">
              Are you sure you want to terminate{" "}
              <span className="font-semibold text-red-400">
                {selectedProc.Name || selectedProc.name}
              </span>{" "}
              (PID: {extractPid(selectedProc) || "-"})?
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-gray-700 text-gray-200 hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleTerminate} 
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Terminating...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" /> Terminate
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Running Apps */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold flex items-center gap-2">
            Running Apps
            <span className="text-sm font-normal text-gray-400">
              ({filteredRunning.length})
            </span>
          </h2>
          <input
            type="text"
            placeholder="Search running apps..."
            value={searchRunning}
            onChange={(e) => setSearchRunning(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {filteredRunning.length === 0 ? (
          <div className="p-4 text-gray-400 text-center bg-gray-800 rounded-xl">
            No running apps found
          </div>
        ) : (
          <div className="overflow-x-auto bg-gray-800 rounded-xl border border-gray-700">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-700 text-gray-300">
                <tr>
                  {["Name", "PID", "CPU (s)", "Memory (MB)", "Window Title"].map(
                    (col) => (
                      <th
                        key={col}
                        className="px-4 py-3 text-left font-medium tracking-wide"
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filteredRunning.map((proc) => (
                  <tr
                    key={extractPid(proc) || Math.random()}
                    onClick={() => {
                      setSelectedProc(proc);
                      setConfirmOpen(true);
                    }}
                    className="hover:bg-gray-700/60 odd:bg-gray-800 even:bg-gray-850 text-gray-200 cursor-pointer transition"
                  >
                    <td className="px-4 py-3 border-t border-gray-700">
                      {proc.Name || proc.name}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-700">
                      {extractPid(proc) || "-"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-700">
                      {proc.CPU ? proc.CPU.toFixed(2) : "0"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-700">
                      {proc.WS
                        ? (proc.WS / 1024 / 1024).toFixed(2)
                        : "0"}
                    </td>
                    <td className="px-4 py-3 border-t border-gray-700">
                      {proc.MainWindowTitle || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Background Apps */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Background Apps</h2>
          <input
            type="text"
            placeholder="Search background apps..."
            value={searchBackground}
            onChange={(e) => setSearchBackground(e.target.value)}
            className="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {visibleBackground.length === 0 ? (
          <div className="p-4 text-gray-400 text-center bg-gray-800 rounded-xl">
            No background apps found
          </div>
        ) : (
          <>
            <div className="overflow-x-auto bg-gray-800 rounded-xl border border-gray-700">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-700 text-gray-300">
                  <tr>
                    {["Name", "PID", "CPU (s)", "Memory (MB)", "Uptime"].map(
                      (col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-left font-medium tracking-wide"
                        >
                          {col}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {visibleBackground.map((proc) => (
                    <tr
                      key={extractPid(proc) || Math.random()}
                      onClick={() => {
                        setSelectedProc(proc);
                        setConfirmOpen(true);
                      }}
                      className="hover:bg-gray-700/60 odd:bg-gray-800 even:bg-gray-850 text-gray-200 cursor-pointer transition"
                    >
                      <td className="px-4 py-3 border-t border-gray-700">
                        {proc.Name || proc.name}
                      </td>
                      <td className="px-4 py-3 border-t border-gray-700">
                        {extractPid(proc) || "-"}
                      </td>
                      <td className="px-4 py-3 border-t border-gray-700">
                        {proc.CPU ? proc.CPU.toFixed(2) : "0"}
                      </td>
                      <td className="px-4 py-3 border-t border-gray-700">
                        {proc.WS
                          ? (proc.WS / 1024 / 1024).toFixed(2)
                          : "0"}
                      </td>
                      <td className="px-4 py-3 border-t border-gray-700">
                        {proc.Uptime || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visibleCount < filteredBackground.length ? (
              <div className="text-center mt-5">
                <button
                  onClick={handleLoadMore}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
                >
                  Load More
                </button>
              </div>
            ) : (
              <div className="text-center mt-5 text-gray-400">
                All background apps loaded
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default ProcessTable;
