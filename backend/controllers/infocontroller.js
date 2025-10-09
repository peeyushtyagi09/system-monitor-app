const InfoModel = require("../model/infoModel");
const si = require("systeminformation");
const os = require("os");
const fs = require("fs");
const axios = require("axios");
const { exec } = require("child_process"); 
const path = require('path');

// servicess
const { getProcesses } = require("../services/ProcessServices")
const { getbackgroundProcesses } = require("../services/BackgroundProcess")
function startOHMIfNeeded() {
  exec('tasklist', (err, stdout) => {
    if (err) {
      console.error("Error checking tasks:", err);
      return;
    }
    if (!stdout.toLowerCase().includes("openhardwaremonitor.exe")) {
      // Start OHM minimized
      exec('"C:\\Path\\To\\OpenHardwareMonitor.exe" /minimize', (err) => {
        if (err) {
          console.error("Error starting OHM:", err);
        } else {
          console.log("Open Hardware Monitor started");
        }
      });
    } else {
      console.log("Open Hardware Monitor already running");
    }
  });
}

async function getCpuTemp() {
  startOHMIfNeeded(); // Ensure OHM running before fetch

  try {
    const res = await axios.get("http://localhost:8085/data.json", { timeout: 2000 });
    const data = res.data;

    let cpuTemp = null;

    function search(node) {
      if (node && node.Text === "CPU Package" && node.Value) {
        cpuTemp = node.Value;
        return;
      }
      if (node.Children && Array.isArray(node.Children)) {
        for (const child of node.Children) {
          search(child);
          if (cpuTemp !== null) break;
        }
      }
    }

    if (Array.isArray(data)) {
      for (const node of data) {
        search(node);
        if (cpuTemp !== null) break;
      }
    } else {
      search(data);
    }

    if (cpuTemp !== null) {
      console.log("CPU Temperature:", cpuTemp);
      return cpuTemp;
    } else {
      throw new Error("CPU Package temperature not found");
    }
  } catch (err) {
    console.error("Error fetching CPU temperature:", err.message);
    return null;
  }
}

getCpuTemp();



// Battery Cycle Count
function getBatteryCycleCount() {
  return new Promise((resolve, reject) => {
    exec(
      'powershell.exe -Command "(Get-WmiObject -Namespace root\\wmi -Class BatteryCycleCount).CycleCount"',
      (err, stdout, stderr) => {
        if (err) return reject(err);
        if (stderr) return reject(stderr);
        resolve(parseInt(stdout.trim(), 10));
      }
    );
  });
}

// Example usage
getBatteryCycleCount().then(console.log).catch(console.error);

// Helper: Windows Disk I/O + Dirty Pages
async function getWindowsDiskIO() {
  return new Promise((resolve, reject) => {
    const psCmd = `$read = (Get-Counter '\\PhysicalDisk(_Total)\\Disk Read Bytes/sec').CounterSamples[0].CookedValue; $write = (Get-Counter '\\PhysicalDisk(_Total)\\Disk Write Bytes/sec').CounterSamples[0].CookedValue; Write-Output $read; Write-Output $write`;

    exec(`powershell -NoProfile -Command "${psCmd.replace(/(\r\n|\n|\r)/gm, ' ')}"`, { maxBuffer: 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err);

      try {
        const parts = stdout.trim().split(/\r?\n/).map(v => v.trim());
        const read = parts.length > 0 ? parseFloat(parts[0]) : 0;
        const write = parts.length > 1 ? parseFloat(parts[1]) : 0;

        resolve({
          readMBps: isNaN(read) ? 0 : read / 1024 / 1024,
          writeMBps: isNaN(write) ? 0 : write / 1024 / 1024,
        });
      } catch (e) {
        reject(e);
      }
    });
  });
}

getWindowsDiskIO().then(console.log).catch(console.error);



const infoController = {
  getSystemInfo: async (req, res) => {
    try {
      // --- CPU ---
      // getSystemInfo
        const loadData = await si.currentLoad();
        const cpuData = await si.cpu();  

        // ✅ Await the promise and clean the value
        let rawTemp = await getCpuTemp();
        let tempValue = null;

        if (rawTemp) {
          const match = rawTemp.toString().match(/[\d.]+/); // extract numbers like 55.4
          tempValue = match ? parseFloat(match[0]) : null;  // safely convert to number
        }

        const cpu = {
          cpuLoad: loadData.currentLoad,
          cpuFrequency: cpuData.speed,
          flags: cpuData.flags ? cpuData.flags.split(" ") : [],
          temperature: tempValue // ✅ now a number or null
        };

      // Memory
      const memData = await si.mem();
      const memory = {
        total: memData.total,
        free: memData.free,
        used: memData.used,
        active: memData.active,
        available: memData.available,
        swapUsed: memData.swaptotal ? memData.swapused : 0,
        swapTotal: memData.swaptotal
      };
      
      // Disk
      const fsSize = await si.fsSize();
      const usagePercent = fsSize[0]
        ? (fsSize[0].used / fsSize[0].size) * 100
        : null;

      // Disk I/O (Windows only)
      let readSpeed = null;
      let writeSpeed = null;
      try {
        const winDisk = await getWindowsDiskIO(); // fixed helper
        readSpeed = winDisk.readMBps;
        writeSpeed = winDisk.writeMBps;
      } catch (err) {
        console.warn("Disk stats not available:", err.message);
      }

      const disk = {
        usagePercent,
        readSpeed,
        writeSpeed, 
      };

       // --- Network ---
       const netStats = await si.networkStats();
       const netConnections = await si.networkConnections();
       const network = {
         interface: netStats[0]?.iface ?? "unknown",
         rxBytes: netStats[0]?.rx_bytes ?? 0, // received bytes
         txBytes: netStats[0]?.tx_bytes ?? 0, // transmitted bytes
         rxSec: netStats[0]?.rx_sec ?? 0,     // receive speed
         txSec: netStats[0]?.tx_sec ?? 0,     // transmit speed
         connections: netConnections.length,
       };// Battery
       const bat = await si.battery();

        let cycleCount = bat.cycleCount || null;
        try {
          cycleCount = await getBatteryCycleCount();
        } catch (err) {
          console.warn("Failed to fetch cycle count from WMI:", err.message);
        }

        const battery = {
          percent: bat.percent,
          isCharging: bat.isCharging,
          acConnected: bat.acConnected,
          cycleCount,
          designedCapacity: bat.designedCapacity || null,
          maxCapacity: bat.maxCapacity || null,
          health: null, // updated health value or null
        };
       // System Usage
      const proc = await si.processes();
      const system = {
        totalProcesses: proc.all,
        runningProcesses: proc.running,
        blockedProcesses: proc.blocked,
        sleepingProcesses: proc.sleeping,
        uptime: os.uptime(), // seconds
      };

      // processes
      const processes = await getProcesses();
      // console.log("proceseese: ", processes);

      // background processes
      const backgroundProcesses = await getbackgroundProcesses();
      

      // Build snapshot (do not block response on DB)
      const snapshot = {
        cpu,
        memory,
        disk,
        network,
        battery,
        system,
        processes,
        backgroundProcesses,
      };

      // Optionally save to DB if connected, otherwise continue
      let saved = null;
      try {
        const mongoose = require("mongoose");
        if (mongoose.connection.readyState === 1) {
          saved = await InfoModel.create(snapshot);
        }
      } catch (e) {
        console.warn("DB save failed:", e.message);
      }

      const info = saved || snapshot;

      const warnings = [];
      if (cpu.cpuLoad > 80) warnings.push("⚠️ CPU load is high");
      if (cpu.temperature > 85) warnings.push("🔥 CPU temperature too high");
      if (memory.used / memory.total > 0.9) warnings.push("⚠️ Memory usage above 90%");


      // Return latest snapshot too
      res.json({ info, warnings });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to get CPU info" });
    }
  },

     // ✅ CPU History
     getCpuHistory: async (req, res) => {
      try {
        const history = await InfoModel.find({})
          .sort({ createdAt: -1 })
          .limit(30)
          .select("cpu.cpuLoad cpu.temperature createdAt -_id"); // ✅ include temperature
        res.json(history.reverse());
      } catch {
        res.status(500).json({ error: "Failed to fetch CPU history" });
      }
    },
    
    // ✅ Battery History Endpoint
    getBatteryHistory: async (req, res) => {
      try {
        const history = await InfoModel.find({})
          .sort({ createdAt: -1 })
          .limit(30)
          .select("battery.percent createdAt -_id");

        res.json(history.reverse());
      } catch (err) {
        res.status(500).json({ error: "Failed to fetch Battery history" });
      }
    },
      // ✅ System History
      getSystemHistory: async (req, res) => {
        try {
          const history = await InfoModel.find({})
            .sort({ createdAt: -1 })
            .limit(30)
            .select("system.totalProcesses system.uptime createdAt -_id");
          res.json(history.reverse());
        } catch {
          res.status(500).json({ error: "Failed to fetch System history" });
        }
      },
      // ✅ Memory History
  getMemoryHistory: async (req, res) => {
    try {
      const history = await InfoModel.find({})
        .sort({ createdAt: -1 })
        .limit(30)
        .select("memory.used memory.free memory.total createdAt -_id");
      res.json(history.reverse());
    } catch {
      res.status(500).json({ error: "Failed to fetch Memory history" });
    }
  },

  getDiskHistory: async (req, res) => {
    try {
      const history = await InfoModel.find({})
        .sort({ createdAt: -1 })
        .limit(30)
        .select("disk.usagePercent disk.readSpeed disk.writeSpeed createdAt -_id");
      res.json(history.reverse());
    } catch {
      res.status(500).json({ error: "Failed to fetch Disk history" });
    }
  },

  // ✅ Network History
  getNetworkHistory: async (req, res) => {
    try {
      const history = await InfoModel.find({})
        .sort({ createdAt: -1 })
        .limit(30)
        .select("network.rxSec network.txSec network.rxBytes network.txBytes createdAt -_id");
      res.json(history.reverse());
    } catch {
      res.status(500).json({ error: "Failed to fetch Network history" });
    }
  },
};

module.exports = infoController;
