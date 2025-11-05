const userCollection = require("../../models/userSchema")
const mongoosePaginate = require("mongoose-paginate")
const mongoose = require("mongoose")

pagenate = userCollection.schema.plugin(mongoosePaginate)
// user manage page
//test 0  
// module.exports.getUsers1 = async(req, res) => {
//   try {
//     const page = parseInt(req.query.page) || 1;
//     const perPage = parseInt(req.query.perPage) || 10

//     const users = await userCollection.paginate({},{page, limit: perPage})
//     console.log(users);
//     // res.render('admin-usermanage', { users });

//   } catch(error){
//     console.error(error);
//     res.status(500).send('Internal Server Error')
//   }
// }

//test 1
module.exports.getUsers = async(req,res) => {
  try {
    const usercollection = await userCollection.find()
    res.render("admin-usermanage", {usercollection})
  } catch(error) {
    console.error("Error in getUsers:", error)
    res.status(500).render("admin-usermanage", { 
      usercollection: [], 
      error: "Error loading users. Please try again." 
    })
  }
}

// block user
module.exports.blockUser = async(req,res) => {
  try {
    const Iduser = req.params.userId
    if (!Iduser || !mongoose.Types.ObjectId.isValid(Iduser)) {
      return res.status(400).redirect("/admin/admin-usermanage")
    }
    
    const user = await userCollection.findById(Iduser)
    if (!user) {
      return res.status(404).redirect("/admin/admin-usermanage")
    }
    
    await userCollection.updateOne({_id:Iduser},{$set:{status:"Block"}})
    res.redirect("/admin/admin-usermanage") 
  } catch (error) {
    console.error("Error in blockUser:", error)
    res.status(500).redirect("/admin/admin-usermanage")
  }
}

// unblock user
module.exports.unblockUser = async(req,res) => {
  try {
    const Iduser = req.params.userId
    if (!Iduser || !mongoose.Types.ObjectId.isValid(Iduser)) {
      return res.status(400).redirect("/admin/admin-usermanage")
    }
    
    const user = await userCollection.findById(Iduser)
    if (!user) {
      return res.status(404).redirect("/admin/admin-usermanage")
    }
    
    await userCollection.updateOne({_id:Iduser},{$set:{status:"unblocked"}})
    res.redirect("/admin/admin-usermanage") 
  } catch (error) {
    console.error("Error in unblockUser:", error)
    res.status(500).redirect("/admin/admin-usermanage")
  }
}