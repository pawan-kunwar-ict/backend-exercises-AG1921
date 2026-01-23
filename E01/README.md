# Exercise set 01

# Exercise set 01

**AI assistance: AI25%** (Used for guidance on code structure, troubleshooting errors, and understanding Node.js modules)


Example documentation file for the exercise set 01. This file should be updated with the completion of each task in the set and the link for this documentation should be submitted to Moodle.

**Use image links to include screenshots of your solutions.**

**The completion of each task (e.g. a request/response from an API client, console messages, screens from database admin software) should be made visible using screeshots.** 

## Task 1

What I did: Installed Node.js and created my first script.

Code I wrote:
```javascript
console.log("Hello Node.js!")
console.log("Today is:", new Date().toDateString())

``` 
here is my Proof it works,

![Task1 output](screenshots/task1-output.png)


![Postman](screenshots/Postman_access_granted.png)

## Task 2

I explored Node.js environment using the process object.

Code:
```javascript
console.log("=== Node.js Environment Information ===");
console.log("Node.js version:", process.version);
console.log("Current working directory:", process.cwd());
console.log("Operating system platform:", process.platform);
console.log("Process ID:", process.pid);
console.log("Environment variable - PATH:", process.env.PATH ? "Exists" : "Not found");
console.log("Environment variable - USERPROFILE:", process.env.USERPROFILE || process.env.HOME || "Not found");

``` 

Screenshot
![Task2 Output](screenshots/task2-output.png)


## Task 3

I Worked with the built-in OS module to get system information.

Code (system-info.js):
```javascript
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

```

Output

![Task3 Output](screenshots/task3-output.png)

## Task 4

I Performed file system operations using fs/promises module.

Code (file-ops.js):
```javascript
import fs from 'fs/promises';

async function fileOperations() {
  try {
    const fileName = 'output.txt';
    const now = new Date();
    const content = `Name: Your Name\nDate: ${now.toLocaleDateString()}\nTime: ${now.toLocaleTimeString()}`;
    
    // Write to file
    await fs.writeFile(fileName, content);
    console.log('File created successfully:', fileName);
    
    // Read from file
    const data = await fs.readFile(fileName, 'utf8');
    console.log('\nFile content:');
    console.log('--------------');
    console.log(data);
    console.log('--------------');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

fileOperations();

```

Output
![Task4 output](screenshots/task4-output.png)

## Task 5

I Created a JSON API server with three endpoints using the built-in http module.


**Project structure:**
- `package.json` - ES module configuration
- `server.js` - HTTP server with route handling
- `system-utils.js` - Reusable system information module

**Code (server.js - main routes):**
```javascript
import http from 'http';
import { getSystemInfo } from './system-utils.js';

const PORT = 3000;

const server = http.createServer(async (req, res) => {
  if (req.url === '/api/system' && req.method === 'GET') {
    const systemInfo = await getSystemInfo();
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(systemInfo, null, 2));
    
  } else if (req.url === '/api/time' && req.method === 'GET') {
    const now = new Date();
    const timeInfo = {
      iso: now.toISOString(),
      unix: Math.floor(now.getTime() / 1000),
      local: now.toLocaleString(),
      utc: now.toUTCString()
    };
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(timeInfo, null, 2));
    
  } else if (req.url === '/' && req.method === 'GET') {
    // HTML home page with links to API endpoints
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html); // HTML content omitted for brevity
    
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint not found' }, null, 2));
  }

});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

Code (system-utils.js): 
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



```
and the output screenshots,
![Task5 Output](screenshots/task5-system-api.png)
![Task5 Output](screenshots/task5-terminal.png)
![Task5 Output](screenshots/task5-time-api.png)
