const { DataTypes } = require('sequelize');
const sequelize = require('../DB/connection.js');

const Company = sequelize.define("company",{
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
    industry:{
        type:DataTypes.STRING,
        allowNull:false
    },
    size:{
        type:DataTypes.INTEGER,
        allowNull:false
    },
    contact_info:{
        type:DataTypes.STRING,
        allowNull:false
    },
    location:{
        type:DataTypes.STRING,
        allowNull:false
    }
});

module.exports = Company;