import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, getDoc, query, where, limit } from 'firebase/firestore';

const CATEGORY_COLLECTION = 'categories';
const PRODUCT_COLLECTION = 'products';

export interface Category {
    id?: string;
    name: string;
    description: string;
    slug: string;
    status: 'active' | 'inactive';
    imageUrl?: string;
    createdAt: string;
}

export const categoryService = {
    getAll: async (): Promise<Category[]> => {
        const snapshot = await getDocs(collection(db, CATEGORY_COLLECTION));
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
    },

    getActive: async (): Promise<Category[]> => {
        const q = query(collection(db, CATEGORY_COLLECTION), where('status', '==', 'active'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
    },

    getById: async (id: string): Promise<Category | null> => {
        const docRef = doc(db, CATEGORY_COLLECTION, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Category;
        }
        return null;
    },

    isNameUnique: async (name: string, excludeId?: string): Promise<boolean> => {
        const q = query(collection(db, CATEGORY_COLLECTION), where('name', '==', name), limit(1));
        const snapshot = await getDocs(q);
        if (snapshot.empty) return true;
        if (excludeId && snapshot.docs[0].id === excludeId) return true;
        return false;
    },

    hasProducts: async (categoryName: string): Promise<boolean> => {
        const q = query(collection(db, PRODUCT_COLLECTION), where('category', '==', categoryName), limit(1));
        const snapshot = await getDocs(q);
        return !snapshot.empty;
    },

    create: async (category: Omit<Category, 'id'>) => {
        return await addDoc(collection(db, CATEGORY_COLLECTION), category);
    },

    update: async (id: string, category: Partial<Category>) => {
        const docRef = doc(db, CATEGORY_COLLECTION, id);
        return await updateDoc(docRef, category);
    },

    delete: async (id: string) => {
        const category = await categoryService.getById(id);
        if (category && await categoryService.hasProducts(category.name)) {
            throw new Error('Cannot delete section with assigned products');
        }
        const docRef = doc(db, CATEGORY_COLLECTION, id);
        return await deleteDoc(docRef);
    }
};
