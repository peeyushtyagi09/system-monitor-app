const { exec } = require("child_process");

const getbackgroundProcesses = () => {
    return new Promise((resolve, reject) => {
        const psCommand = `
    $procs = Get-Process | Where-Object { $_.MainWindowHandle -eq 0 -and $_.StartTime -ne $null }; 
    $result = $procs | ForEach-Object { 
        if ($_.StartTime -ne $null) {
            $uptime = (Get-Date) - $_.StartTime; 
            [PSCustomObject]@{ 
                Name = $_.Name; 
                Id = $_.Id; 
                CPU = $_.CPU; 
                WS = $_.WS; 
                Uptime = '{0} hours, {1} minutes, {2} seconds' -f $uptime.Hours, $uptime.Minutes, $uptime.Seconds
            }
        }
    }; 
    $result | Where-Object { $_ -ne $null } | ConvertTo-Json -Depth 3 -Compress
`.replace(/\n/g, ' ');


        exec(`powershell -Command "& {${psCommand}}"`, (err, stdout, stderr) => {
            if (err) return reject(err);
            if (stderr) return reject(stderr);

            try {
                const apps = stdout.trim() ? JSON.parse(stdout) : []; ;
                resolve(apps);
            } catch (e) {
                reject(e);
            }
        });
    });
};

// Example usage with proper error handling
getbackgroundProcesses()
    .then(processes => console.log('Background processes:', processes))
    .catch(err => console.error('Error fetching background processes:', err));


module.exports = { getbackgroundProcesses };
