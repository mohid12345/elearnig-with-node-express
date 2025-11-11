const mongoose = require("mongoose")
const orderCollection = require("../../models/order");
const userCollection = require("../../models/userSchema");
const courseCollection = require("../../models/course");
const couponCollection = require("../../models/coupons");


// render coupon list 
module.exports.getCouponlist = async(req,res) => {
  try{
    const coupons = await couponCollection.find()
    res.render("admin-couponlist", { coupons })
  }catch(error){
    console.error("Error: ", error);
  }
}

// render add coupon page
module.exports.addCoupon = async(req,res) => {
  try{
    res.render("admin-addcoupon")
  }catch(error){
    console.error("Error: ", error);
  }
} 

// save coupon
module.exports.postCoupon = async(req,res) => {
  try {
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    // Validation
    if (!req.body.couponCode || req.body.couponCode.trim() === '') {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Coupon code is required" });
      }
      return res.status(400).redirect("/admin/add-coupon?error=Coupon code is required");
    }
    
    if (!req.body.discountAmount || isNaN(req.body.discountAmount) || parseFloat(req.body.discountAmount) < 0) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Valid discount amount is required" });
      }
      return res.status(400).redirect("/admin/add-coupon?error=Valid discount amount is required");
    }
    
    if (!req.body.minimumPurchase || isNaN(req.body.minimumPurchase) || parseFloat(req.body.minimumPurchase) < 0) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Valid minimum purchase is required" });
      }
      return res.status(400).redirect("/admin/add-coupon?error=Valid minimum purchase is required");
    }
    
    if (!req.body.expiryDate) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Expiry date is required" });
      }
      return res.status(400).redirect("/admin/add-coupon?error=Expiry date is required");
    }
    
    const expiryDate = new Date(req.body.expiryDate);
    if (expiryDate < new Date()) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Expiry date must be in the future" });
      }
      return res.status(400).redirect("/admin/add-coupon?error=Expiry date must be in the future");
    }

    const couponCode = req.body.couponCode.trim();
    
    // Check if coupon code already exists
    const existingCoupon = await couponCollection.findOne({ couponCode: couponCode });
    if (existingCoupon) {
      if (isAjax) {
        return res.status(409).json({ success: false, message: "Coupon code already exists" });
      }
      return res.status(409).redirect("/admin/add-coupon?error=Coupon code already exists");
    }
    
    await couponCollection.create({
      couponCode: couponCode,
      description: req.body.description || '',
      discountAmount: parseFloat(req.body.discountAmount),
      minimumPurchase: parseFloat(req.body.minimumPurchase),
      expiryDate: expiryDate,
      status: req.body.status || 'Unblock',
    })
    
    if (isAjax) {
      const coupons = await couponCollection.find();
      return res.json({ success: true, message: "Coupon created successfully", coupons });
    }
    res.redirect("/admin/coupon-list")
  }catch(error){
    console.error("Error in postCoupon: ", error);
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
    res.status(500).redirect("/admin/add-coupon?error=Internal server error");
  }
}

// render coupon edit
module.exports.editCoupon = async(req,res) => {
  try{
    const couponId = req.params.couponId;
    const coupon = await couponCollection.findById({_id: couponId})
    res.render("admin-editcoupon", {coupon})
  }catch(error){
    console.error("Error: ", error);
  }
}

// save edited coupon
module.exports.postEditcoupon = async(req,res) => {
  try{
    const couponId = req.params.couponId
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    if (!couponId || !mongoose.Types.ObjectId.isValid(couponId)) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Invalid coupon ID" });
      }
      return res.status(400).redirect("/admin/coupon-list");
    }
    
    const coupon = await couponCollection.findById(couponId)
    if (!coupon) {
      if (isAjax) {
        return res.status(404).json({ success: false, message: "Coupon not found" });
      }
      return res.status(404).redirect("/admin/coupon-list");
    }
    
    // Validation
    if (!req.body.couponCode || req.body.couponCode.trim() === '') {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Coupon code is required" });
      }
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Coupon code is required`);
    }
    
    if (!req.body.discountAmount || isNaN(req.body.discountAmount) || parseFloat(req.body.discountAmount) < 0) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Valid discount amount is required" });
      }
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Valid discount amount is required`);
    }
    
    if (!req.body.minimumPurchase || isNaN(req.body.minimumPurchase) || parseFloat(req.body.minimumPurchase) < 0) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Valid minimum purchase is required" });
      }
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Valid minimum purchase is required`);
    }
    
    if (!req.body.expiryDate) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Expiry date is required" });
      }
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Expiry date is required`);
    }
    
    const expiryDate = new Date(req.body.expiryDate);
    if (expiryDate < new Date()) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Expiry date must be in the future" });
      }
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Expiry date must be in the future`);
    }
    
    coupon.couponCode = req.body.couponCode.trim();
    coupon.description = req.body.description || '';
    coupon.discountAmount = parseFloat(req.body.discountAmount);
    coupon.minimumPurchase = parseFloat(req.body.minimumPurchase);
    coupon.expiryDate = expiryDate;
    coupon.status = req.body.status || 'Unblock';
    await coupon.save();

    if (isAjax) {
      const coupons = await couponCollection.find();
      return res.json({ success: true, message: "Coupon updated successfully", coupons });
    }
    res.redirect("/admin/coupon-list")
  }catch(error){
    console.error("Error in postEditcoupon: ", error);
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
    res.status(500).redirect("/admin/coupon-list");
  }
}

// block category
module.exports.blockCoupon = async (req,res) => {
  try {
    const couponId = req.params.couponId
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    if (!couponId || !mongoose.Types.ObjectId.isValid(couponId)) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Invalid coupon ID" });
      }
      return res.status(400).redirect('/admin/coupon-list');
    }
    
    const coupon = await couponCollection.findById(couponId);
    if (!coupon) {
      if (isAjax) {
        return res.status(404).json({ success: false, message: "Coupon not found" });
      }
      return res.status(404).redirect('/admin/coupon-list');
    }
    
    const updatedStatus = await couponCollection.updateOne({_id: couponId}, {$set: {status: "Block"}})
    if (isAjax) {
      return res.json({ success: true, status: "Block", couponId: couponId });
    }
    res.redirect('/admin/coupon-list')
  } catch (error) {
    console.error(error)
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.status(500).redirect('/admin/coupon-list')
  }
}

// unblock category
module.exports.unblockCoupon = async (req,res) => {
  try {
    const couponId = req.params.couponId
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    if (!couponId || !mongoose.Types.ObjectId.isValid(couponId)) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Invalid coupon ID" });
      }
      return res.status(400).redirect('/admin/coupon-list');
    }
    
    const coupon = await couponCollection.findById(couponId);
    if (!coupon) {
      if (isAjax) {
        return res.status(404).json({ success: false, message: "Coupon not found" });
      }
      return res.status(404).redirect('/admin/coupon-list');
    }
    
    const updatedStatus = await couponCollection.updateOne({_id: couponId}, {$set: {status: "Unblock"}})
    if (isAjax) {
      return res.json({ success: true, status: "Unblock", couponId: couponId });
    }
    res.redirect('/admin/coupon-list')
  } catch (error) {
    console.error(error)
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.status(500).redirect('/admin/coupon-list')
  }
}
