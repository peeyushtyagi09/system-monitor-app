const {exec} = require('child_process');

function runCommand(command, opts = {}) {
    return new Promise((resolve, reject) => {
      const execOpts = { windowsHide: true, shell: true, ...opts, timeout: 5000 };  // Add timeout!
      exec(command, execOpts, (error, stdout, stderr) => {
        if (error) {
          console.error("systemActions exec error:", error);
          return reject(new Error(stderr.toString() || error.message));
        }
        if (stderr && stderr.toString().trim()) {
          console.warn("systemActions exec stderr:", stderr.toString());
        }
        resolve(stdout.toString());
      });
    });
  }
  

module.exports = { runCommand }