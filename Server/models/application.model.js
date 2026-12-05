const { DataTypes } = require('sequelize');
const sequelize = require('../DB/connection.js');

const Application = sequelize.define("application",{
    id:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    job_title:{
        type:DataTypes.STRING,
        allowNull:false
    },
    application_date:{
        type:DataTypes.DATE,
        allowNull:false
    },
    status:{
        type:DataTypes.STRING,
        defaultValue:"pending",
        allowNull:false
    },
    notes:{
        type:DataTypes.STRING,
        allowNull:true
    },
    document:{
        type:DataTypes.STRING,
        allowNull:true
    },
    interview_date:{
        type:DataTypes.DATE,
        allowNull:true
    }
});

module.exports = Application;