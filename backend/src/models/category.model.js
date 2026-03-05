const { db } = require('../firebase');

const collection = db.collection('categories');

const Category = {
    // Create a new category
    create: async (data) => {
        const docRef = await collection.add({
            ...data,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        return { id: docRef.id, ...data };
    },

    // Get all categories
    findAll: async (status = null) => {
        let query = collection.orderBy('name', 'asc');
        if (status) {
            query = query.where('status', '==', status);
        }
        const snapshot = await query.get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    // Get category by ID
    findById: async (id) => {
        const doc = await collection.doc(id).get();
        if (!doc.exists) return null;
        return { id: doc.id, ...doc.data() };
    },

    // Check if name exists
    findByName: async (name, excludeId = null) => {
        let query = collection.where('name', '==', name);
        const snapshot = await query.get();
        const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        if (results.length === 0) return true;
        if (excludeId && results.length === 1 && results[0].id === excludeId) return true;
        return false;
    },

    // Update category
    update: async (id, data) => {
        await collection.doc(id).update({
            ...data,
            updatedAt: new Date().toISOString()
        });
        return { id, ...data };
    },

    // Delete category
    delete: async (id) => {
        await collection.doc(id).delete();
        return true;
    }
};

module.exports = Category;
