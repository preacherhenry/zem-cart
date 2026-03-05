import { API_BASE_URL } from '../config';
import { uploadService } from './uploadService';

export interface Category {
    id?: string;
    name: string;
    description: string;
    slug: string;
    status: 'active' | 'inactive';
    image_url?: string;
    createdAt: string;
}

export const categoryService = {
    getAll: async (): Promise<Category[]> => {
        const response = await fetch(`${API_BASE_URL}/categories`);
        return await response.json();
    },

    getActive: async (): Promise<Category[]> => {
        const response = await fetch(`${API_BASE_URL}/categories?status=active`);
        return await response.json();
    },

    getById: async (id: string): Promise<Category | null> => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`);
        const data = await response.json();
        return data || null;
    },

    isNameUnique: async (name: string, excludeId?: string): Promise<boolean> => {
        const response = await fetch(`${API_BASE_URL}/categories/unique?name=${encodeURIComponent(name)}${excludeId ? `&excludeId=${excludeId}` : ''}`);
        const data = await response.json();
        return data.unique;
    },

    hasProducts: async (categoryName: string): Promise<boolean> => {
        // This might need a custom endpoint or check on the client side for now
        // For migration, we'll keep it as is but point to REST
        const response = await fetch(`${API_BASE_URL}/categories/hasProducts?name=${encodeURIComponent(categoryName)}`);
        const data = await response.json();
        return data.hasProducts;
    },

    create: async (category: Omit<Category, 'id'>) => {
        const response = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        return await response.json();
    },

    update: async (id: string, category: Partial<Category>) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        return await response.json();
    },

    delete: async (id: string) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    }
};

export const uploadImage = uploadService.uploadImage;
