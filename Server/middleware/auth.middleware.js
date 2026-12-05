const { compareToken } = require("../models/user.model.js");

const AuthUser = async ( req , res , next) => {
    try{
        const token = req.get('authToken');
        const userDetails = compareToken(token);
        req.userDetails = userDetails;
        next();
    }catch(err){
        console.log(err);
    }
}

module.exports = AuthUser;