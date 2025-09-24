// src/components/SystemActions.jsx
import React, { useState } from "react";
import api from "../api/api"; 
import { Power, RefreshCcw, Moon, Globe, Trash2, Loader2, XCircle } from "lucide-react";


const SystemActions = () => {
  const [loading, setLoading] = useState(false);
  const [currentAction, setCurrentAction] = useState("");

  // generic API caller
  const runAction = async (endpoint, body = {}, label = "") => {
    try {
      setLoading(true);
      setCurrentAction(label);
      await api.post(endpoint, body);
      alert(`✅ Action executed: ${label}`);
    } catch (err) {
      console.error(err);
      alert(`❌ Failed: ${err.message}`);
    } finally {
      setLoading(false);
      setCurrentAction("");
    }
  };

  return (
    <div className="bg-gray-900 p-6 rounded-2xl shadow-xl space-y-6">
      <h2 className="text-xl font-semibold text-white flex items-center gap-2">
        ⚡ System Actions
      </h2>

      <div className="grid gap-3">
        {/* Shutdown */}
        <button
          onClick={() => runAction('/actions/shutdown', {}, "Shutdown")}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-3 rounded-lg w-full text-white font-medium  disabled:opacity-50 hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300"
          // disabled={loading}
        >
          {loading && currentAction === "Shutdown" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Power className="w-4 h-4" />
          )}
          Shutdown
        </button>

        {/* Restart */}
        <button
          onClick={() => runAction("/actions/restart", {}, "Restart")}
          className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 px-4 py-3 rounded-lg w-full text-white font-medium hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300 disabled:opacity-50"
          // disabled={loading}
        >
          {loading && currentAction === "Restart" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCcw className="w-4 h-4" />
          )}
          Restart
        </button>

        {/* Hibernate */}
        <button
          onClick={() => runAction("/actions/hibernate", {}, "Hibernate")}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-3 rounded-lg w-full text-white font-medium hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300 disabled:opacity-50"
          // disabled={loading}
        >
          {loading && currentAction === "Hibernate" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
          Hibernate
        </button>

        {/* Flush DNS */}
        <button
          onClick={() => runAction("/actions/flush-dns", {}, "Flush DNS")}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-3 rounded-lg w-full text-white font-medium hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300 disabled:opacity-50"
          // disabled={loading}
        >
          {loading && currentAction === "Flush DNS" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Globe className="w-4 h-4" />
          )}
          Flush DNS
        </button>

        {/* Clear Temp */}
        {/* Clear Temp */}
        <button
          onClick={() => runAction("/actions/clear-temp", {}, "Clear Temp")}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-3 rounded-lg w-full text-white font-medium hover:scale-105 hover:shadow-lg hover:shadow-black transition-transform duration-300 disabled:opacity-50"
          // disabled={loading}
        >
          {loading && currentAction === "Clear Temp" ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Trash2 className="w-4 h-4" />
          )}
          Clear Temp Files
        </button>


        
      </div>
    </div>
  );
};

export default SystemActions;
