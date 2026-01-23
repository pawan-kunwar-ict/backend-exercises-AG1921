console.log("=== Node.js Environment Information ===");
console.log("Node.js version:", process.version);
console.log("Current working directory:", process.cwd());
console.log("Operating system platform:", process.platform);
console.log("Process ID:", process.pid);
console.log("Environment variable - PATH:", process.env.PATH ? "Exists" : "Not found");
console.log("Environment variable - USERPROFILE:", process.env.USERPROFILE || process.env.HOME || "Not found");