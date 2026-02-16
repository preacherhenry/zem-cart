import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productService } from '../services/productService';
import { categoryService, type Category } from '../services/categoryService';
import type { Product } from '../services/productService';

const EditProduct: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [sections, setSections] = useState<Category[]>([]);
    const [formData, setFormData] = useState<Omit<Product, 'id'>>({
        name: '',
        price: 0,
        description: '',
        category: '',
        imageUrl: '',
        stock: 0,
        featured: false
    });

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        if (!id) {
            console.error("Product ID is missing.");
            navigate('/products');
            setFetching(false);
            return;
        }
        try {
            const [productData, sectionsData] = await Promise.all([
                productService.getById(id),
                categoryService.getActive()
            ]);

            setSections(sectionsData);

            if (productData) {
                const { id: _, ...rest } = productData;
                setFormData(rest);
            }
        } catch (error) {
            console.error("Error loading data:", error);
            alert('Failed to load data');
            navigate('/products');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'number' ? parseFloat(value) : value
        }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: checked
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!id) return;

        if (!formData.category) {
            alert('Please select a section');
            return;
        }

        setLoading(true);
        try {
            await productService.update(id, formData);
            alert('Product updated successfully!');
            navigate('/products');
        } catch (error) {
            console.error("Error updating product:", error);
            alert('Failed to update product');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return <div className="p-8">Loading product data...</div>;

    return (
        <div className="max-w-2xl mx-auto bg-white p-8 rounded shadow">
            <h2 className="text-2xl font-bold mb-6 text-indigo-700">Edit Product</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Product Name</label>
                    <input
                        type="text"
                        name="name"
                        required
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={formData.name}
                        onChange={handleChange}
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Price (K)</label>
                        <input
                            type="number"
                            name="price"
                            required
                            min="0"
                            step="0.01"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={formData.price}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                        <input
                            type="number"
                            name="stock"
                            required
                            min="0"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            value={formData.stock}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Section <span className="text-red-500">*</span></label>
                    <select
                        name="category"
                        required
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={formData.category}
                        onChange={handleChange}
                    >
                        <option value="">Select a section</option>
                        {sections.map(sec => (
                            <option key={sec.id} value={sec.name}>{sec.name}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Image URL</label>
                    <input
                        type="url"
                        name="imageUrl"
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={formData.imageUrl}
                        onChange={handleChange}
                        placeholder="https://example.com/image.jpg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                        name="description"
                        rows={3}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                        value={formData.description}
                        onChange={handleChange}
                    />
                </div>

                <div className="flex items-center">
                    <input
                        type="checkbox"
                        name="featured"
                        id="featured"
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        checked={formData.featured}
                        onChange={handleCheckboxChange}
                    />
                    <label htmlFor="featured" className="ml-2 block text-sm text-gray-900">
                        Featured Product
                    </label>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate('/products')}
                        className="bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Update Product'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditProduct;
