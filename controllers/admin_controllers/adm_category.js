const adminCollection = require("../../models/adminSchema");
const categoryCollection = require("../../models/category");
const mongoose = require("mongoose");

//render catagory page with data
module.exports.getCategory = async (req, res) => {
    try {
        const categories = await categoryCollection.find();
        res.render("admin-categorylist", { categories });
    } catch (error) {
        console.error(error);
        res.status(500).render("admin-categorylist", { 
            categories: [], 
            error: "Error loading categories. Please try again." 
        });
    }
};

// adding catagory data
module.exports.postCategory = async (req, res) => {
    try {
        // Validation
        if (!req.body.catgName || req.body.catgName.trim() === '') {
            return res.status(400).json({ success: false, message: "Category name is required" });
        }

        const catgName = req.body.catgName.trim();
        const categorydata = await categoryCollection.findOne({ catgName: catgName });
        
        if (categorydata) {
            return res.status(409).json({ success: false, message: "Category already exists" });
        }
        
        await categoryCollection.create({
            catgName: catgName,
            catgDiscription: req.body.catgDiscription || '',
        });
        
        const categories = await categoryCollection.find();
        res.status(200).json({ success: true, message: "Category added successfully", categories });
    } catch (error) {
        console.error("Error in postCategory:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// render edit category data page
module.exports.editCategory = async (req, res) => {
    try {
        const category = req.params.categoryId;
        if (!category || !mongoose.Types.ObjectId.isValid(category)) {
            return res.status(400).redirect("/admin/category-list");
        }
        
        const categorydata = await categoryCollection.findById(category);
        if (!categorydata) {
            return res.status(404).redirect("/admin/category-list");
        }
        
        res.render("admin-editcategory", { categorydata });
    } catch (error) {
        console.error("Error in editCategory:", error);
        res.status(500).redirect("/admin/category-list");
    }
};

// update category
module.exports.updateCategory = async (req, res) => {
    try {
        const categoryId = req.params.categoryId;
        
        // Validation
        if (!req.body.catgName || req.body.catgName.trim() === '') {
            return res.status(400).redirect("/admin/category-list");
        }
        
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return res.status(400).redirect("/admin/category-list");
        }
        
        const category = await categoryCollection.findById(categoryId);
        if (!category) {
            return res.status(404).redirect("/admin/category-list");
        }
        
        category.catgName = req.body.catgName.trim();
        category.catgDiscription = req.body.catgDiscription || '';
        await category.save();
        
        res.redirect("/admin/category-list");
    } catch (error) {
        console.error("Error in updateCategory:", error);
        res.status(500).redirect("/admin/category-list");
    }
};

// delete category
module.exports.deleteCategory = async (req, res) => {
    try {
        const categoryId = req.params.categoryId;
        const result = await categoryCollection.deleteOne({ _id: categoryId });

        if (result.deletedCount === 1) {
            // Successful deletion
            res.json({ success: true, message: 'Category deleted successfully' });
        } else {
            // Category not found
            res.status(404).json({ success: false, error: 'Category not found' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
};
