import { API_BASE_URL } from '../config';

export interface Product {
    id?: string;
    name: string;
    price: number;
    description: string;
    category_id: string;
    category_name?: string;
    image_url: string;
    stock: number;
    featured: boolean;
}

export const getImageUrl = (url: string) => {
    if (!url) return 'https://via.placeholder.com/150';
    if (url.startsWith('http')) return url;
    // For local uploads which we'll handle later, but for now just Return as is or placeholder
    return url;
};

export const productService = {
    getAll: async () => {
        const response = await fetch(`${API_BASE_URL}/products`);
        return await response.json();
    },

    getById: async (id: string): Promise<Product | null> => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`);
        const data = await response.json();
        return data || null;
    },

    create: async (product: Product) => {
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        return await response.json();
    },

    update: async (id: string, product: Partial<Product>) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        return await response.json();
    },

    delete: async (id: string) => {
        const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    },

    getStats: async (): Promise<any[]> => {
        const response = await fetch(`${API_BASE_URL}/products.php?action=stats`);
        return await response.json();
    }
};
