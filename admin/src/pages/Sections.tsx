import React, { useEffect, useState } from 'react';
import { categoryService, type Category } from '../services/categoryService';

const Sections: React.FC = () => {
    const [sections, setSections] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        status: 'active' as 'active' | 'inactive',
        imageUrl: ''
    });

    useEffect(() => {
        loadSections();
    }, []);

    const loadSections = async () => {
        try {
            const data = await categoryService.getAll();
            setSections(data);
        } catch (error) {
            console.error("Error loading sections:", error);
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
                alert("A section with this name already exists. Please use a unique name.");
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
            setFormData({ name: '', description: '', status: 'active', imageUrl: '' });
            setIsEditing(false);
            setEditId(null);
            loadSections();
        } catch (error) {
            console.error("Error saving section:", error);
            alert("Failed to save section");
        }
    };

    const handleEdit = (section: Category) => {
        setIsEditing(true);
        setEditId(section.id!);
        setFormData({
            name: section.name,
            description: section.description,
            status: section.status || 'active',
            imageUrl: section.imageUrl || ''
        });
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this section?')) {
            try {
                await categoryService.delete(id);
                loadSections();
            } catch (error) {
                console.error("Error deleting section:", error);
                alert(error instanceof Error ? error.message : "Failed to delete section");
            }
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-600">Loading sections...</div>;

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-800">Section Management</h2>

            {/* Form */}
            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-100">
                <h3 className="text-xl font-semibold mb-6 text-indigo-700">{isEditing ? 'Edit Section' : 'Create New Section'}</h3>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Section Name <span className="text-red-500">*</span></label>
                            <input
                                type="text"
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
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                rows={3}
                                placeholder="Enter a brief description of the section..."
                            />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Status</label>
                            <select
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                            <p className="mt-1 text-xs text-gray-500">Only active sections appear in the product creation form.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Section Image URL</label>
                            <input
                                type="url"
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-3 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                value={formData.imageUrl}
                                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                placeholder="https://example.com/section-image.jpg"
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="bg-indigo-600 text-white px-6 py-3 rounded-md font-medium hover:bg-indigo-700 transition shadow-sm active:transform active:scale-95"
                            >
                                {isEditing ? 'Update Section' : 'Create Section'}
                            </button>
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsEditing(false);
                                        setEditId(null);
                                        setFormData({ name: '', description: '', status: 'active', imageUrl: '' });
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
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Section Info</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {sections.map((section) => (
                                <tr key={section.id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {section.imageUrl ? (
                                            <img src={section.imageUrl} alt={section.name} className="h-12 w-12 rounded-lg object-cover border border-gray-100 shadow-sm" />
                                        ) : (
                                            <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-semibold text-gray-900">{section.name}</div>
                                        <div className="text-sm text-gray-500 max-w-xs truncate">{section.description || 'No description'}</div>
                                        <div className="text-xs text-gray-400 mt-1 font-mono">{section.slug}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${section.status === 'active'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                            }`}>
                                            {section.status?.toUpperCase() || 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-4">
                                        <button
                                            onClick={() => handleEdit(section)}
                                            className="text-indigo-600 hover:text-indigo-900 font-bold transition hover:underline"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(section.id!)}
                                            className="text-red-600 hover:text-red-900 font-bold transition hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {sections.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-gray-500">
                                        <div className="flex flex-col items-center">
                                            <svg className="w-12 h-12 text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                            </svg>
                                            <span>No sections found. Start by creating one!</span>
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

export default Sections;
