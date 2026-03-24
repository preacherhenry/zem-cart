const mysql = require('mysql2/promise');
const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
    const serviceAccount = require('../../serviceAccountKey.json');
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

async function migrate() {
    let connection;
    try {
        console.log('Connecting to MySQL...');
        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'zed_cart'
        });

        console.log('Connected to MySQL successfully.');

        // 1. Migrate Categories
        console.log('Fetching categories from MySQL...');
        const [categories] = await connection.execute('SELECT * FROM categories');
        console.log(`Found ${categories.length} categories.`);

        const categoryMap = {}; // oldId -> newId

        for (const cat of categories) {
            console.log(`Migrating category: ${cat.name}`);
            const docRef = await db.collection('categories').add({
                name: cat.name,
                description: cat.description || '',
                old_id: cat.id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            categoryMap[cat.id] = docRef.id;
        }

        // 2. Migrate Products
        console.log('Fetching products from MySQL...');
        const [products] = await connection.execute('SELECT * FROM products');
        console.log(`Found ${products.length} products.`);

        for (const prod of products) {
            console.log(`Migrating product: ${prod.name}`);
            
            // Map image URL if it's local
            let imageUrl = prod.image_url;
            if (imageUrl && imageUrl.includes('uploads/')) {
                // If it's a local PHP upload, the user might need to upload these manually later
                // or we could potentially automate this too if we have the files.
                // For now, we'll keep the relative path or the full original URL.
                console.warn(`Product ${prod.name} has a local image path: ${imageUrl}`);
            }

            await db.collection('products').add({
                name: prod.name,
                description: prod.description || '',
                price: parseFloat(prod.price),
                stock: parseInt(prod.stock) || 0,
                category_id: categoryMap[prod.category_id] || prod.category_id.toString(),
                image_url: imageUrl || '',
                featured: prod.featured === 1,
                old_id: prod.id,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
        }

        console.log('Migration completed successfully!');

    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        if (connection) await connection.end();
    }
}

migrate();
