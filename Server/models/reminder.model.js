const { DataTypes } = require('sequelize');
const sequelize = require('../DB/connection.js');

const Reminder = sequelize.define("reminder",{
    id:{
        type:DataTypes.INTEGER,
        primaryKey:true,
        autoIncrement:true,
        allowNull:false
    },
    reminder_date:{
        type:DataTypes.DATE,
        allowNull:false
    },
    messageType:{
        type:DataTypes.STRING,
        allowNull:false
    },
    isSend:{
        type:DataTypes.BOOLEAN,
        defaultValue:0
    }
});

module.exports = Reminder;