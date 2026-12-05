const { Sequelize } = require('sequelize');
require('dotenv').config();

const connection = new Sequelize(process.env.DATABASE,process.env.USER,process.env.DB_PASSWORD,{
    host:process.env.HOST,
    dialect:"mysql"
});

(
    async() => {
        try{
            await connection.authenticate();
            console.log("Database is connected");
        }catch(err){
            console.log(err);
            process.exit(1);
        }
    }
)()

module.exports = connection;