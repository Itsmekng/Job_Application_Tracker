const { where } = require("sequelize");
const {User , createToken } = require("../models/user.model.js");
const ApiError = require("../utils/ApiError.js");
const bcrypt = require('bcrypt');

const createAccount = async (req , res , next) => {
    try{
        const {name , email , password} = req.body;

        const existingUser = await User.findAll({
            attributes:['id'],
            where:{
                email: email
            }
        })

        if(existingUser[0]){
            throw new ApiError(409,"User already exist");
        }

        const hash = await bcrypt.hash( password , 10)

        const user = await User.create({name,email,password:hash});

        return res.success(createToken(user.id , user.name),"User is created",201);

    }catch(err){
        next(err);
    }
}

const loginAccount = async (req , res , next) =>{
    try{

        const { email , password } = req.body;

        let user = await User.findOne({
            attributes:['id','password','name'],
            where:{
                email
            },
            raw:true
        });

        if(!user){
            throw new ApiError(404,"User not found");
        }

        const result = await bcrypt.compare(password , user.password)

        if(result == true){
            return res.success(createToken(user.id , user.name),"login success",200);
        }else{
            return next(new ApiError(401,"User not authorized"));
        }

    }catch(err){
        next(err);
    }
};

const getUserDetails = async (req , res , next) => {
    try{
        const id = req.userDetails.UserId;
        const user = await User.findOne({
            attributes:['id','name','email','avatar','current_job_role','experience_years','skills','preferred_locations','resume_url','linkedin_url','portfolio_url'],
            where:{
                id
            },
            raw:true
        });
        res.success(user,"User found",200);
    }catch(err){
        next(err);
    }
}

const editUserDetails = async (req , res , next) => {
    try{
        const { current_job_role ,email ,experience_years, linkedin_url ,name ,portfolio_url ,preferred_locations ,resume_url ,skills } = req.body;
        
        if(experience_years === ""){
            await User.update(
            { current_job_role , linkedin_url ,name ,portfolio_url ,preferred_locations ,resume_url ,skills },{
                where:{
                    email
                }
            }
        );
        }else{
            await User.update(
                { current_job_role ,experience_years, linkedin_url ,name ,portfolio_url ,preferred_locations ,resume_url ,skills },{
                    where:{
                        email
                    }
                }
            );
        }
        
        const user = await User.findOne({
            attributes:['id','name','email','avatar','current_job_role','experience_years','skills','preferred_locations','resume_url','linkedin_url','portfolio_url'],
            where:{
                email
            },
            raw:true
        })
        
        res.success(user,"User found",200);
    }catch(err){
        next(err)
    }
};

const uploadAvatar = async (req , res , next) => {
    try{
        const { message } = req.body;
        
        await User.update({
            avatar:message
        },{
            where:{
                id:req.userDetails.UserId
            }
        });
        res.end();
    }catch(err){
        next(err);
    }
}

module.exports = {
    createAccount, loginAccount, getUserDetails, editUserDetails, uploadAvatar
}