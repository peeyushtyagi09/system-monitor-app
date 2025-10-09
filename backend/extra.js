const { exec } = require("child_process");
const axios = require("axios");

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
