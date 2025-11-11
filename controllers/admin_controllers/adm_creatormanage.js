const creatorCollection = require("../../models/creatorSchema")
const mongoose = require("mongoose")


// user manage page
module.exports.getCreator = async(req,res)=>{
try {
    const creatorcollection = await creatorCollection.find()
    res.render("admin-creatormanage",{creatorcollection})
} catch(error) {
    console.error("Error in getCreator:", error)
    res.status(500).render("admin-creatormanage", { 
      creatorcollection: [], 
      error: "Error loading creators. Please try again." 
    })
}
}

//admin-block creator
module.exports.blockCreator = async(req,res)=>{
  try{
    const Idcreator = req.params.creatorId
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    if (!Idcreator || !mongoose.Types.ObjectId.isValid(Idcreator)) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Invalid creator ID" });
      }
      return res.status(400).redirect("/admin/admin-creatormanage")
    }
    
    const creator = await creatorCollection.findById(Idcreator)
    if (!creator) {
      if (isAjax) {
        return res.status(404).json({ success: false, message: "Creator not found" });
      }
      return res.status(404).redirect("/admin/admin-creatormanage")
    }
    
    await creatorCollection.updateOne({_id:Idcreator},{$set:{status:"Block"}})
    if (isAjax) {
      return res.json({ success: true, status: "Block", creatorId: Idcreator });
    }
    res.redirect("/admin/admin-creatormanage")
  }
  catch(error){
    console.error("Error in blockCreator:", error)
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.status(500).redirect("/admin/admin-creatormanage")
  }
}

//unblock creator
module.exports.unblockCreator = async(req,res)=>{
  try{
    const Idcreator = req.params.creatorId
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    
    if (!Idcreator || !mongoose.Types.ObjectId.isValid(Idcreator)) {
      if (isAjax) {
        return res.status(400).json({ success: false, message: "Invalid creator ID" });
      }
      return res.status(400).redirect("/admin/admin-creatormanage")
    }
    
    const creator = await creatorCollection.findById(Idcreator)
    if (!creator) {
      if (isAjax) {
        return res.status(404).json({ success: false, message: "Creator not found" });
      }
      return res.status(404).redirect("/admin/admin-creatormanage")
    }
    
    await creatorCollection.updateOne({_id: Idcreator},{$set:{status:"unblocked"}})
    if (isAjax) {
      return res.json({ success: true, status: "unblocked", creatorId: Idcreator });
    }
    res.redirect("/admin/admin-creatormanage")
  } catch(error) {
    console.error("Error in unblockCreator:", error)
    const isAjax = req.xhr || (req.headers && (req.headers["x-requested-with"] === "XMLHttpRequest" || (req.headers.accept && req.headers.accept.includes("application/json"))));
    if (isAjax) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.status(500).redirect("/admin/admin-creatormanage")
  }
}

// // unblock user
// module.exports.unblockUser = async(req,res) => {
//   try {
//     const Iduser = req.params.userId
//     const newStatus = await userCollection.findById({_id:Iduser})
//     const updatedStatus = await userCollection.updateOne({_id:Iduser},{$set:{status:"unblocked"}})
//     res.redirect("/admin/admin-usermanage") 
//   } catch (error) {
//     console.error(error)
//   }
// }