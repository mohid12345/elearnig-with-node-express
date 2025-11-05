const creatorCollection = require("../models/creatorSchema");
const jwt = require("jsonwebtoken");
require("dotenv").config();

module.exports.verifyCreator = (req,res,next) => {
  try {
    const token1 = req.cookies.token1; 
    if (!token1) {
      return res.redirect("/creator/creatorLogin");   
    }
    
    jwt.verify(token1, process.env.JWT_SECRET_KEY, (err, decoded) => {
      if(err) {
        res.clearCookie("token1");
        res.clearCookie("loggedIn1");
        return res.redirect("/creator/creatorLogin");   
      }
      req.creator = decoded; //decoded data stored in req.creator and used further
      next();
    });
  } catch (error) {
    console.error("Error in verifyCreator:", error);
    res.clearCookie("token1");
    res.clearCookie("loggedIn1");
    return res.redirect("/creator/creatorLogin");
  }
};

module.exports.checkBlockedStatus = async (req,res,next) => {
    try {
        const creator = req.creator;
        if (!creator) {
            return res.redirect("/creator/creatorLogin");
        }
        
        const currcreator = await creatorCollection.findOne({email: creator});
        if (!currcreator) {
            res.clearCookie("token1");
            res.clearCookie("loggedIn1");
            return res.redirect("/creator/creatorLogin");
        }
        
        if (currcreator.status === "Block") {
            res.clearCookie("token1");
            res.clearCookie("loggedIn1");
            return res.render("creatorLogin", {subreddit: "Creator is blocked"});
        }
        next();
    } catch (error) {
        console.error("Error in checkBlockedStatus:", error);
        res.clearCookie("token1");
        res.clearCookie("loggedIn1");
        return res.redirect("/creator/creatorLogin");
    }
};
