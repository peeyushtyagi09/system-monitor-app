const express = require("express");
const router = express.Router();
const infoController = require("../controllers/infocontroller");

// --- MAIN SYSTEM INFO (save snapshot + return latest) ---
router.get("/", infoController.getSystemInfo);

// --- HISTORY ENDPOINTS ---
router.get("/cpu/history", infoController.getCpuHistory);
router.get("/memory/history", infoController.getMemoryHistory);
router.get("/disk/history", infoController.getDiskHistory);
router.get("/network/history", infoController.getNetworkHistory);
router.get("/battery/history", infoController.getBatteryHistory);
router.get("/system/history", infoController.getSystemHistory);

// Kill Processes


module.exports = router;