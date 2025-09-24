// src/services/systemActions.js
const { exec } = require('child_process');
const os = require('os');

function runCommand(command, opts = {}) {
  return new Promise((resolve, reject) => {
    console.log('[systemActions] Running:', command);
    exec(command, { windowsHide: true, shell: true, ...opts }, (error, stdout, stderr) => {
      if (error) {
        console.error('[systemActions] exec error:', error);
        return reject(new Error((stderr && stderr.toString()) || error.message));
      }
      if (stderr && stderr.toString().trim()) {
        console.warn('[systemActions] exec stderr:', stderr.toString());
      }
      console.log('[systemActions] exec stdout:', (stdout || '').toString());
      resolve((stdout || '').toString());
    });
  });
}

const actions = {
  clearTemp: async () => {
    if (os.platform() === 'win32') {
      // run via cmd to ensure proper env expansion
      return runCommand('cmd /c "del /q /f /s %TEMP%\\* 2>nul"');
    } else {
      return runCommand('rm -rf /tmp/*');
    }
  },

  flushDNS: async () => {
    if (os.platform() === 'win32') {
      return runCommand('ipconfig /flushdns');
    } else if (os.platform() === 'darwin') {
      return runCommand('sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder');
    } else {
      return runCommand('sudo systemd-resolve --flush-caches || sudo /etc/init.d/dns-clean restart');
    }
  },

  killProcess: async (pid) => {
    if (pid === undefined || pid === null) throw new Error('PID required');
    const n = Number(pid);
    if (!Number.isFinite(n)) throw new Error('PID must be a number');
    console.log('[systemActions] Executing kill for PID:', n);
    if (os.platform() === 'win32') {
      return runCommand(`taskkill /PID ${n} /F`);
    } else {
      return runCommand(`kill -9 ${n}`);
    }
  },

  restart: async () => {
    if (os.platform() === 'win32') {
      return runCommand('shutdown /r /t 0');
    } else {
      return runCommand('sudo reboot');
    }
  },

  shutdown: async () => {
    if (os.platform() === 'win32') {
      return runCommand('shutdown /s /t 0');
    } else {
      return runCommand('sudo shutdown now');
    }
  },

  hibernate: async () => {
    if (os.platform() === 'win32') {
      return runCommand('shutdown /h');
    } else {
      return runCommand('systemctl hibernate || pm-hibernate');
    }
  }
};

module.exports = actions;
