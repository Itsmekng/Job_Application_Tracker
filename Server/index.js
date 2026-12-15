const express = require('express');
const app = express();
const connection = require('./DB/connection.js');
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();
require("./models/index.js");
require('./cronJob/sendReminder.js');

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({extended:true}));

app.get("/",(req , res) => {
    res.send("Welcome to Job Application tracker !");
});

const userRouter = require('./routes/user.routes.js');
const applicationRouter = require('./routes/application.routes.js'); 
const responseHandler = require('./middleware/response.middleware.js');
const errorHandler = require('./middleware/error.middleware.js');

app.use(responseHandler);
app.use("/api/v1/user",userRouter);
app.use("/api/v1/application",applicationRouter);
app.use(errorHandler);

connection.sync().then(() => {
    app.listen(process.env.PORT , () => {
        console.log("Server is listen on Port:", process.env.PORT);
    });
}).catch((err) => {
    console.log(err);
    process.exit(1);
});

