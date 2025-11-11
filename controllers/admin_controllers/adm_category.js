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
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        
        if (!category || !mongoose.Types.ObjectId.isValid(category)) {
            if (isAjax) {
                return res.status(400).json({ success: false, message: "Invalid category ID" });
            }
            return res.status(400).redirect("/admin/category-list");
        }
        
        const categorydata = await categoryCollection.findById(category);
        if (!categorydata) {
            if (isAjax) {
                return res.status(404).json({ success: false, message: "Category not found" });
            }
            return res.status(404).redirect("/admin/category-list");
        }
        
        if (isAjax) {
            return res.json({ success: true, category: categorydata });
        }
        res.render("admin-editcategory", { categorydata });
    } catch (error) {
        console.error("Error in editCategory:", error);
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        if (isAjax) {
            return res.status(500).json({ success: false, message: "Internal Server Error" });
        }
        res.status(500).redirect("/admin/category-list");
    }
};

// update category
module.exports.updateCategory = async (req, res) => {
    try {
        const categoryId = req.params.categoryId;
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        
        // Validation
        if (!req.body.catgName || req.body.catgName.trim() === '') {
            if (isAjax) {
                return res.status(400).json({ success: false, message: "Category name is required" });
            }
            return res.status(400).redirect("/admin/category-list");
        }
        
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            if (isAjax) {
                return res.status(400).json({ success: false, message: "Invalid category ID" });
            }
            return res.status(400).redirect("/admin/category-list");
        }
        
        const category = await categoryCollection.findById(categoryId);
        if (!category) {
            if (isAjax) {
                return res.status(404).json({ success: false, message: "Category not found" });
            }
            return res.status(404).redirect("/admin/category-list");
        }
        
        category.catgName = req.body.catgName.trim();
        category.catgDiscription = req.body.catgDiscription || '';
        await category.save();
        
        if (isAjax) {
            const categories = await categoryCollection.find();
            return res.json({ success: true, message: "Category updated successfully", categories });
        }
        res.redirect("/admin/category-list");
    } catch (error) {
        console.error("Error in updateCategory:", error);
        const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
        if (isAjax) {
            return res.status(500).json({ success: false, message: "Internal Server Error" });
        }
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
