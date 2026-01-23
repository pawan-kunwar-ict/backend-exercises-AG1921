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