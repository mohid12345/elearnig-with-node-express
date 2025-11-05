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
    if (!Idcreator || !mongoose.Types.ObjectId.isValid(Idcreator)) {
      return res.status(400).redirect("/admin/admin-creatormanage")
    }
    
    const creator = await creatorCollection.findById(Idcreator)
    if (!creator) {
      return res.status(404).redirect("/admin/admin-creatormanage")
    }
    
    await creatorCollection.updateOne({_id:Idcreator},{$set:{status:"Block"}})
    res.redirect("/admin/admin-creatormanage")
  }
  catch(error){
    console.error("Error in blockCreator:", error)
    res.status(500).redirect("/admin/admin-creatormanage")
  }
}

//unblock creator
module.exports.unblockCreator = async(req,res)=>{
  try{
    const Idcreator = req.params.creatorId
    if (!Idcreator || !mongoose.Types.ObjectId.isValid(Idcreator)) {
      return res.status(400).redirect("/admin/admin-creatormanage")
    }
    
    const creator = await creatorCollection.findById(Idcreator)
    if (!creator) {
      return res.status(404).redirect("/admin/admin-creatormanage")
    }
    
    await creatorCollection.updateOne({_id: Idcreator},{$set:{status:"unblocked"}})
    res.redirect("/admin/admin-creatormanage")
  } catch(error) {
    console.error("Error in unblockCreator:", error)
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