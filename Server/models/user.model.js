const { DataTypes } = require('sequelize');
const sequelize = require('../DB/connection.js');
const jwt = require('jsonwebtoken');

const User = sequelize.define("user",{
    id:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    name:{
        type:DataTypes.STRING,
        allowNull:false
    },
    email:{
        type:DataTypes.STRING,
        unique:true,
        allowNull:false
    },
    password:{
        type:DataTypes.STRING,
        allowNull:false
    },
    avatar:{
        type:DataTypes.STRING,
        allowNull:true
    },
    current_job_role:{
        type:DataTypes.STRING,
        allowNull:true
    },
    experience_years:{
        type:DataTypes.INTEGER,
        allowNull:true
    },
    skills:{
        type:DataTypes.STRING,
        allowNull:true
    },
    preferred_locations:{
        type:DataTypes.STRING,
        allowNull:true
    },
    resume_url:{
        type:DataTypes.STRING,
        allowNull:true
    },
    linkedin_url:{
        type:DataTypes.STRING,
        allowNull:true
    },
    portfolio_url:{
        type:DataTypes.STRING,
        allowNull:true
    }
});

const createToken = (UserId,UserName) => {
    return jwt.sign({ UserId , UserName }, process.env.JWTTOKEN);
};

const compareToken = (token) => {
   return jwt.verify(token, process.env.JWTTOKEN);
};

module.exports = { User, createToken, compareToken };