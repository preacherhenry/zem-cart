import React, { useEffect, useState } from 'react';
import { categoryService, type Category } from '../services/categoryService';
import { uploadService } from '../services/uploadService';

const Categories: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'active' as 'active' | 'inactive',
        image_url: ''
    });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        loadCategories();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await categoryService.getAll();
            setCategories(data);
        } catch (error) {
            console.error("Error loading categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const slug = formData.name.toLowerCase().replace(/\s+/g, '-');

        try {
            // Uniqueness check
            const isUnique = await categoryService.isNameUnique(formData.name, editId || undefined);
            if (!isUnique) {
                alert("A category with this name already exists. Please use a unique name.");
                return;
            }

            if (isEditing && editId) {
                await categoryService.update(editId, { ...formData, slug });
            } else {
                await categoryService.create({
                    ...formData,
                    slug,
                    createdAt: new Date().toISOString()
                });
            }
            setFormData({ name: '', description: '', status: 'active', image_url: '' });
            setIsEditing(false);
            setEditId(null);
            loadCategories();
            alert(isEditing ? "Category updated successfully!" : "Category created successfully!");
        } catch (error) {
            console.error("Error saving category:", error);
            alert("Failed to save category: " + (error instanceof Error ? error.message : "Unknown error"));
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const url = await uploadService.uploadImage(file);
            setFormData(prev => ({ ...prev, image_url: url }));
        } catch (error) {
            console.error("Error uploading image:", error);
            alert("Failed to upload image: " + (error instanceof Error ? error.message : "Unknown error"));
        } finally {
            setUploading(false);
        }
    };

    const handleEdit = (category: Category) => {
        setIsEditing(true);
        setEditId(category.id!);
        setFormData({
            name: category.name,
            description: category.description,
            status: category.status || 'active',
            image_url: category.image_url || ''
        });
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this category?')) {
            try {
                await categoryService.delete(id);
                loadCategories();
            } catch (error) {
                console.error("Error deleting category:", error);
                alert(error instanceof Error ? error.message : "Failed to delete category");
            }
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-600">Loading categories...</div>;

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800">Category Management</h2>

            {/* Form */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold mb-6 text-indigo-700">{isEditing ? 'Edit Category' : 'Create New Category'}</h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Category Name <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                id="categoryName"
                                name="categoryName"
                                required
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Health & Beauty, Electronics"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                id="categoryDescription"
                                name="categoryDescription"
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                                placeholder="Enter a brief description of the category..."
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select
                                id="categoryStatus"
                                name="categoryStatus"
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                            <p className="mt-1 text-xs text-gray-500">Only active categories appear in the product creation form.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Category Image</label>
                            <input
                                type="file"
                                accept="image/*"
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                onChange={handleFileChange}
                                disabled={uploading}
                            />
                            {uploading && <p className="text-xs text-indigo-600 mt-1">Uploading image...</p>}
                            {formData.image_url && (
                                <div className="mt-2 relative inline-block">
                                    <img src={formData.image_url} alt="Preview" className="h-20 w-20 object-cover rounded border shadow-sm" />
                                    <button
                                        type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, image_url: '' }))}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow hover:bg-red-600 transition"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="bg-indigo-600 text-white px-6 py-3 rounded-md font-medium hover:bg-indigo-700 transition shadow-sm active:transform active:scale-95"
                            >
                                {isEditing ? 'Update Category' : 'Create Category'}
                            </button>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditId(null);
                                        setFormData({ name: '', description: '', status: 'active', image_url: '' });
                                    }}
                                    className="bg-gray-100 text-gray-700 px-6 py-3 rounded-md font-medium hover:bg-gray-200 transition shadow-sm"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </div>
                </form>
            </div>

            {/* List */}
            <div className="bg-white shadow-lg rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Image</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Category Info</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {categories.map((category) => (
                                <tr key={category.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {category.image_url ? (
                                            <img src={category.image_url} alt={category.name} className="h-12 w-12 rounded-lg object-cover border border-gray-100 shadow-sm" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-semibold text-gray-900">{category.name}</div>
                                        <div className="text-sm text-gray-500 max-w-xs truncate">{category.description || 'No description'}</div>
                                        <div className="text-xs text-gray-400 mt-1 font-mono">{category.slug}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${category.status === 'active'
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-red-100 text-red-800'
                                            }`}>
                                            {category.status?.toUpperCase() || 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                        <button
                                            onClick={() => handleEdit(category)}
                                            className="text-indigo-600 hover:text-indigo-900 font-bold transition hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(category.id!)}
                                            className="text-red-600 hover:text-red-900 font-bold transition hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {categories.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-gray-500">
                                        <div className="flex flex-col items-center">
                                            <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                            </svg>
                                            <span>No categories found. Start by creating one!</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Categories;
