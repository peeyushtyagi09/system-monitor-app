const fs = require("fs");
const path = require("path");
const cheerio = require("cheerio");

const reportFile = path.join(__dirname, "../battery-reports/battery-report.html");

function parseBatteryReport() {
  if (!fs.existsSync(reportFile)) return null;
  const html = fs.readFileSync(reportFile, "utf-8");
  const $ = cheerio.load(html);

  const capacityHistory = [];
  const usageHistory = [];
  const lifeEstimates = [];

  $("table").each((i, table) => {
    const headers = $(table).find("th").map((i, th) => $(th).text().trim().toLowerCase()).get();

    // === Battery Capacity History ===
    if (headers.includes("period") && headers.includes("full charge capacity")) {
      $(table).find("tr").each((j, row) => {
        if (j === 0) return; // skip header
        const cells = $(row).find("td");
        if (cells.length >= 3) {
          capacityHistory.push({
            period: $(cells[0]).text().trim(),
            fullCharge: $(cells[1]).text().trim(),
            designCapacity: $(cells[2]).text().trim(),
          });
        }
      });
    }

    // === Usage History ===
    else if (headers.includes("start") && headers.includes("active")) {
      $(table).find("tr").each((j, row) => {
        if (j === 0) return;
        const cells = $(row).find("td");
        if (cells.length >= 5) {
          usageHistory.push({
            period: $(cells[0]).text().trim(),
            batteryActive: $(cells[1]).text().trim(),
            batteryStandby: $(cells[2]).text().trim(),
            acActive: $(cells[3]).text().trim(),
            acStandby: $(cells[4]).text().trim(),
          });
        }
      });
    }

    // === Battery Life Estimates ===
    else if (headers.includes("at full charge") && headers.includes("at design capacity")) {
      $(table).find("tr").each((j, row) => {
        if (j === 0) return;
        const cells = $(row).find("td");
        if (cells.length >= 5) {
          lifeEstimates.push({
            period: $(cells[0]).text().trim(),
            fullChargeActive: $(cells[1]).text().trim(),
            fullChargeStandby: $(cells[2]).text().trim(),
            designActive: $(cells[3]).text().trim(),
            designStandby: $(cells[4]).text().trim(),
          });
        }
      });
    }
  });

  console.log("✅ Parsed battery data:");
  console.log({ capacityHistory, usageHistory, lifeEstimates });
  return { capacityHistory, usageHistory, lifeEstimates };
}

module.exports = { parseBatteryReport };
