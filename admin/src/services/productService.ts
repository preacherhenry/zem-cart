import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';

const PRODUCT_COLLECTION = 'products';

export interface Product {
    id?: string;
    name: string;
    price: number;
    description: string;
    category: string;
    imageUrl: string;
    stock: number;
    featured: boolean;
}

export const productService = {
    getAll: async () => {
        const snapshot = await getDocs(collection(db, PRODUCT_COLLECTION));
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
    },

    create: async (product: Product) => {
        return await addDoc(collection(db, PRODUCT_COLLECTION), product);
    },

    update: async (id: string, product: Partial<Product>) => {
        const docRef = doc(db, PRODUCT_COLLECTION, id);
        return await updateDoc(docRef, product);
    },

    delete: async (id: string) => {
        const docRef = doc(db, PRODUCT_COLLECTION, id);
        return await deleteDoc(docRef);
    }
};
