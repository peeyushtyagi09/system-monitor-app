const { exec } = require("child_process");

const getProcesses = () => {
  return new Promise((resolve, reject) => {
    const psCommand = `Get-Process | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object Name,Id,CPU,WS,MainWindowTitle | ConvertTo-Json -Depth 3 -Compress`;
    exec(`powershell -Command "${psCommand}"`, (err, stdout, stderr) => {
      if (err) return reject(err);
      if (stderr) return reject(stderr);

      try {
        const apps = stdout.trim() ? JSON.parse(stdout) : [];
        resolve(apps); // ✅ actually return the array
      } catch (e) {
        reject(e);
      }
    });
  });
};

module.exports = { getProcesses };
