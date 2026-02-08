import { MongoClient } from 'mongodb';

const uri = "mongodb+srv://pawankunwar503_db_user:bx0KK3tSVKQOebxs@cluster0.iqvs4r4.mongodb.net/?appName=Cluster0";

async function testConnection() {
  const client = new MongoClient(uri);
  
  try {
    console.log('🔌 Attempting to connect to MongoDB Atlas...');
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas successfully!');
    
    // Test by listing databases
    const adminDb = client.db().admin();
    const databases = await adminDb.listDatabases();
    
    console.log('📊 Available databases:');
    databases.databases.forEach(db => {
      console.log(`  - ${db.name} (size: ${db.sizeOnDisk} bytes)`);
    });
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    console.log('💡 Check:');
    console.log('  1. Is your password correct?');
    console.log('  2. Is your IP address (37.33.136.2) in the access list?');
    console.log('  3. Are you connected to internet?');
  } finally {
    await client.close();
    console.log('🔌 Connection closed.');
  }
}

testConnection();