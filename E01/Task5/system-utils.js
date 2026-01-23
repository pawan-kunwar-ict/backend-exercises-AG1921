import os from 'os';

export async function getSystemInfo() {
  return {
    nodeVersion: process.version,
    uptime: os.uptime() + ' seconds',
    totalMemory: (os.totalmem() / (1024 * 1024)).toFixed(2) + ' MB',
    freeMemory: (os.freemem() / (1024 * 1024)).toFixed(2) + ' MB',
    platform: os.platform(),
    architecture: os.arch(),
    cpuCores: os.cpus().length,
    hostname: os.hostname(),
    userInfo: os.userInfo().username
  };
}