const { db } = require('./src/firebase');

async function testConnection() {
    try {
        console.log('Attempting to read from Firestore...');
        const snapshot = await db.collection('products').get();
        console.log('Connection successful!');
        console.log(`Found ${snapshot.size} documents.`);
        snapshot.forEach(doc => {
            console.log(doc.id, '=>', doc.data());
        });
    } catch (error) {
        console.error('Error connecting to Firestore:', error);
    }
}

testConnection();
