import { MongoClient } from 'mongodb';

const uri = "mongodb+srv://pawankunwar503_db_user:asBBmv6Z0fbgBDQk@cluster0.iqvs4r4.mongodb.net/?appName=Cluster0";

async function testConnection() {
  const client = new MongoClient(uri);
  
  try {
    console.log('🔌 Testing with NEW password...');
    await client.connect();
    console.log('✅ Connected to MongoDB Atlas successfully!');
    
    // List databases
    const adminDb = client.db().admin();
    const databases = await adminDb.listDatabases();
    
    console.log('📊 Available databases:');
    databases.databases.forEach(db => {
      console.log(`  - ${db.name}`);
    });
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  } finally {
    await client.close();
    console.log('🔌 Connection closed.');
  }
}

testConnection();