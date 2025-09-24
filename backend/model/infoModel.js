const mongoose = require("mongoose");
const { uptime } = require("os");

const infoSchema = new mongoose.Schema(
  {
    cpu: {
      cpuLoad: Number,
      cpuFrequency: Number,
      flags: [String],
      temperature: Number,
    },
    memory: {
      total: Number,
      free: Number,
      used: Number,
      active: Number,
      available: Number,
      swapUsed: Number,
      swapTotal: Number,
    },
    disk: {
      usagePercent: Number,
      readSpeed: Number,
      writeSpeed: Number,
      dirtyPages: Number,
    },
    network: {
      interface: String,
      rxBytes: Number,
      txBytes: Number,
      rxSec: Number,
      txSec: Number,
      connections: Number,
    },
    battery: {
      percent: Number,
      isCharging: Boolean,
      acConnected: Boolean,
      cycleCount: Number,
      designedCapacity: Number,
      maxCapacity: Number,
      health: Number,
    },
    system: {
      totalProcesses: Number,
      runningProcesses: Number,
      blockedProcesses: Number,
      sleepingProcesses: Number,
      uptime: Number, // in seconds
    },
    processes: [
      {
        Name: String,
        Id: Number,
        CPU: Number,
        WS: Number,
        MainWindowTitle: String,
      }
    ],
    backgroundProcesses: [
      {
        Name: String,
        Id: Number,
        CPU: Number,
        WS: Number,
        Uptime: String, 
      }
    ],
  },
  { timestamps: true } // <-- keeps createdAt + updatedAt
);

const InfoModel = mongoose.model("Info", infoSchema);
module.exports = InfoModel;
