const Category = require('../models/category.model');

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll(req.query.status);
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ error: 'Category not found' });
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const newCategory = await Category.create(req.body);
        res.status(201).json(newCategory);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const updatedCategory = await Category.update(req.params.id, req.body);
        res.json(updatedCategory);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        await Category.delete(req.params.id);
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.checkUniqueName = async (req, res) => {
    try {
        const isUnique = await Category.findByName(req.query.name, req.query.excludeId);
        res.json({ unique: isUnique });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
