import os from 'os';

function getSystemInfo() {
  return {
    uptime: os.uptime(),
    totalMemory: (os.totalmem() / (1024 * 1024)).toFixed(2) + ' MB',
    platform: os.platform(),
    architecture: os.arch(),
    cpuCores: os.cpus().length
  };
}

const systemInfo = getSystemInfo();
console.log("=== System Information ===");
console.log("System uptime:", systemInfo.uptime, "seconds");
console.log("Total memory:", systemInfo.totalMemory);
console.log("Platform:", systemInfo.platform);
console.log("CPU architecture:", systemInfo.architecture);
console.log("Number of CPU cores:", systemInfo.cpuCores);

