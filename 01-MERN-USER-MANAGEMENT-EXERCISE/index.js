//require -> import a module
const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoute");
const errorMiddleware = require("./middleware/errorMiddleware");

//create an express app
dotenv.config();
const app = express(); 

app.use(express.json());

app.get('/health',(req, res) => {
    res.send('Server is up and running healthy');
});


app.use('/api/users', userRoutes);

app.use((req, res, next) => {
    const err = new Error("Route not found");
    err.statusCode = 404;
    next(err);
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 3000; 

const startServer = async () => {
    try{
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    }
    catch(err)
    {
        console.log(err);
    }
}

startServer();