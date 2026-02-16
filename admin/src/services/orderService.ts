import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc, getDoc, query, orderBy } from 'firebase/firestore';

const ORDER_COLLECTION = 'orders';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    imageUrl: string;
}

export interface Order {
    id?: string;
    userId: string;
    userEmail: string;
    items: OrderItem[];
    totalAmount: number;
    status: OrderStatus;
    createdAt: any;
    updatedAt: any;
    shippingAddress?: string;
}

export const orderService = {
    getAll: async (): Promise<Order[]> => {
        const q = query(collection(db, ORDER_COLLECTION), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order));
    },

    getById: async (id: string): Promise<Order | null> => {
        const docRef = doc(db, ORDER_COLLECTION, id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return { id: docSnap.id, ...docSnap.data() } as Order;
        }
        return null;
    },

    updateStatus: async (id: string, status: OrderStatus): Promise<void> => {
        const docRef = doc(db, ORDER_COLLECTION, id);
        await updateDoc(docRef, {
            status,
            updatedAt: new Date()
        });
    }
};
