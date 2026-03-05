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
        const response = await fetch(`${API_BASE_URL}/categories.php`);
        return await response.json();
    },

    getActive: async (): Promise<Category[]> => {
        const response = await fetch(`${API_BASE_URL}/categories.php?status=active`);
        return await response.json();
    },

    getById: async (id: string): Promise<Category | null> => {
        const response = await fetch(`${API_BASE_URL}/categories.php?id=${id}`);
        const data = await response.json();
        return data || null;
    },

    isNameUnique: async (name: string, excludeId?: string): Promise<boolean> => {
        const response = await fetch(`${API_BASE_URL}/categories.php?name=${encodeURIComponent(name)}${excludeId ? `&excludeId=${excludeId}` : ''}`);
        const data = await response.json();
        return data.unique;
    },

    hasProducts: async (categoryName: string): Promise<boolean> => {
        const response = await fetch(`${API_BASE_URL}/categories.php?action=hasProducts&name=${encodeURIComponent(categoryName)}`);
        const data = await response.json();
        return data.hasProducts;
    },

    create: async (category: Omit<Category, 'id'>) => {
        const response = await fetch(`${API_BASE_URL}/categories.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        return await response.json();
    },

    update: async (id: string, category: Partial<Category>) => {
        const response = await fetch(`${API_BASE_URL}/categories.php?id=${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(category)
        });
        return await response.json();
    },

    delete: async (id: string) => {
        const response = await fetch(`${API_BASE_URL}/categories.php?id=${id}`, {
            method: 'DELETE'
        });
        return await response.json();
    }
};

export const uploadImage = uploadService.uploadImage;
