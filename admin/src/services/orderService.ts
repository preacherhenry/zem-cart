import { API_BASE_URL } from '../config';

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
    user_id: string;
    user_email: string;
    items: OrderItem[];
    total_amount: number;
    status: OrderStatus;
    created_at: string;
    updated_at: string;
    customer_name?: string;
    street?: string;
    city?: string;
    shipping_phone?: string;
}

export const orderService = {
    getAll: async (): Promise<Order[]> => {
        const response = await fetch(`${API_BASE_URL}/orders.php`);
        const data = await response.json();
        return Array.isArray(data) ? data.map((o: any) => ({
            ...o,
            total_amount: parseFloat(o.total_amount)
        })) : [];
    },

    getById: async (id: string): Promise<Order | null> => {
        const response = await fetch(`${API_BASE_URL}/orders.php?order_id=${id}`);
        const data = await response.json();
        if (data && data.length > 0) {
            // Mapping items from the joined response
            const orderInfo = data[0];
            const items = data.map((item: any) => ({
                productId: item.product_id,
                name: item.product_name,
                price: parseFloat(item.price),
                quantity: parseInt(item.quantity),
                imageUrl: item.image_url // Note: need to handle this in backend or mapping
            }));

            return {
                id: orderInfo.id,
                user_id: orderInfo.user_id,
                user_email: orderInfo.user_email || 'N/A',
                customer_name: orderInfo.customer_name || 'N/A',
                total_amount: parseFloat(orderInfo.total_amount),
                status: orderInfo.status,
                created_at: orderInfo.created_at,
                updated_at: orderInfo.updated_at,
                street: orderInfo.street || 'N/A',
                city: orderInfo.city || 'N/A',
                shipping_phone: orderInfo.shipping_phone || 'N/A',
                items: items
            } as Order;
        }
        return null;
    },

    updateStatus: async (id: string, status: OrderStatus): Promise<void> => {
        await fetch(`${API_BASE_URL}/orders.php?order_id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
    }
};
