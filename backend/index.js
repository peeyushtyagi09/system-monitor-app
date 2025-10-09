const express = require("express"); 
const infoRoute = require("./router/infoRouter");
const systemActions = require("./router/systemActions");
const connectDB = require("./DB/db");
const cors = require("cors");
const { runCommand } = require("./action");
const { spawn, exec } = require("child_process");
const path = require("path");
const ohmPath = path.join(__dirname, "../../OpenHardwareMonitor/OpenHardwareMonitor.exe"); 

function startOHM() {
  try{
    const ohm = spawn(ohmPath, ["/minimized"], {
      detached: true,
      stdio: "ignore",
    });
    ohm.unref();
    console.log("✅ OpenHardwareMonitor started automatically");
  }catch (err) {
    console.error("❌ Failed to start OHM:", err.message)
  }
}

// Call it before starting backend server
startOHM();


connectDB();

const app = express();
const PORT = 3000;
// Middleware
app.use(express.json());
app.use(cors({ origin: "*" }));
// Routes
app.use("/api/info", infoRoute);
// SystemActions
app.use("/api/actions", systemActions);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });