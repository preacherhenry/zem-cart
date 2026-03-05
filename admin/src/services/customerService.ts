import { API_BASE_URL } from '../config';

export interface Customer {
    id: string;
    name: string;
    email: string;
    phone?: string;
    created_at?: string;
    total_orders?: number;
    total_spent?: number;
    address?: {
        street: string;
        city: string;
        phone: string;
    };
    orders?: {
        id: string;
        total_amount: number;
        status: string;
        created_at: string;
    }[];
}

export const customerService = {
    getAll: async (): Promise<Customer[]> => {
        const response = await fetch(`${API_BASE_URL}/customers.php`);
        const data = await response.json();
        return Array.isArray(data) ? data.map((c: any) => ({
            ...c,
            total_orders: parseInt(c.total_orders),
            total_spent: parseFloat(c.total_spent)
        })) : [];
    },

    getById: async (id: string): Promise<Customer | null> => {
        const response = await fetch(`${API_BASE_URL}/customers.php?id=${id}`);
        if (!response.ok) return null;
        const data = await response.json();
        return {
            ...data,
            orders: data.orders ? data.orders.map((o: any) => ({
                ...o,
                total_amount: parseFloat(o.total_amount)
            })) : []
        };
    }
};
