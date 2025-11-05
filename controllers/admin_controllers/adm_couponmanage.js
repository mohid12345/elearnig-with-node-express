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
    // Validation
    if (!req.body.couponCode || req.body.couponCode.trim() === '') {
      return res.status(400).redirect("/admin/add-coupon?error=Coupon code is required");
    }
    
    if (!req.body.discountAmount || isNaN(req.body.discountAmount) || parseFloat(req.body.discountAmount) < 0) {
      return res.status(400).redirect("/admin/add-coupon?error=Valid discount amount is required");
    }
    
    if (!req.body.minimumPurchase || isNaN(req.body.minimumPurchase) || parseFloat(req.body.minimumPurchase) < 0) {
      return res.status(400).redirect("/admin/add-coupon?error=Valid minimum purchase is required");
    }
    
    if (!req.body.expiryDate) {
      return res.status(400).redirect("/admin/add-coupon?error=Expiry date is required");
    }
    
    const expiryDate = new Date(req.body.expiryDate);
    if (expiryDate < new Date()) {
      return res.status(400).redirect("/admin/add-coupon?error=Expiry date must be in the future");
    }

    const couponCode = req.body.couponCode.trim();
    
    // Check if coupon code already exists
    const existingCoupon = await couponCollection.findOne({ couponCode: couponCode });
    if (existingCoupon) {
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
    
    res.redirect("/admin/coupon-list")
  }catch(error){
    console.error("Error in postCoupon: ", error);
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
    if (!couponId || !mongoose.Types.ObjectId.isValid(couponId)) {
      return res.status(400).redirect("/admin/coupon-list");
    }
    
    const coupon = await couponCollection.findById(couponId)
    if (!coupon) {
      return res.status(404).redirect("/admin/coupon-list");
    }
    
    // Validation
    if (!req.body.couponCode || req.body.couponCode.trim() === '') {
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Coupon code is required`);
    }
    
    if (!req.body.discountAmount || isNaN(req.body.discountAmount) || parseFloat(req.body.discountAmount) < 0) {
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Valid discount amount is required`);
    }
    
    if (!req.body.minimumPurchase || isNaN(req.body.minimumPurchase) || parseFloat(req.body.minimumPurchase) < 0) {
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Valid minimum purchase is required`);
    }
    
    if (!req.body.expiryDate) {
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Expiry date is required`);
    }
    
    const expiryDate = new Date(req.body.expiryDate);
    if (expiryDate < new Date()) {
      return res.status(400).redirect(`/admin/edit-coupon/${couponId}?error=Expiry date must be in the future`);
    }
    
    coupon.couponCode = req.body.couponCode.trim();
    coupon.description = req.body.description || '';
    coupon.discountAmount = parseFloat(req.body.discountAmount);
    coupon.minimumPurchase = parseFloat(req.body.minimumPurchase);
    coupon.expiryDate = expiryDate;
    coupon.status = req.body.status || 'Unblock';
    await coupon.save();

    res.redirect("/admin/coupon-list")
  }catch(error){
    console.error("Error in postEditcoupon: ", error);
    res.status(500).redirect("/admin/coupon-list");
  }
}

// block category
module.exports.blockCoupon = async (req,res) => {
  try {
    const couponId = req.params.couponId
    const updatedStatus = await couponCollection.updateOne({_id: couponId}, {$set: {status: "Block"}})
    res.redirect('/admin/coupon-list')
  } catch (error) {
    console.error(error)
  }
}

// unblock category
module.exports.unblockCoupon = async (req,res) => {
  try {
    const couponId = req.params.couponId
    const updatedStatus = await couponCollection.updateOne({_id: couponId}, {$set: {status: "Unblock"}})
    res.redirect('/admin/coupon-list')
  } catch (error) {
    console.error(error)
  }
}
