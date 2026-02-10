const { db } = require('../firebase');

const collection = db.collection('products');

const Product = {
    // Create a new product
    create: async (data) => {
        const docRef = await collection.add({
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        return { id: docRef.id, ...data };
    },

    // Get all products
    findAll: async () => {
        const snapshot = await collection.get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    // Get product by ID
    findById: async (id) => {
        const doc = await collection.doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    },

    // Update product
    update: async (id, data) => {
        await collection.doc(id).update({
            ...data,
            updatedAt: new Date().toISOString()
        });
        return { id, ...data };
    },

    // Delete product
    delete: async (id) => {
        await collection.doc(id).delete();
        return true;
    }
};

module.exports = Product;
