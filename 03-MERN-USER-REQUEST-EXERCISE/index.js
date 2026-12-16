
require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');

const authRoute = require('./routes/authRoute');
const userRoute = require('./routes/userRoute');

const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();


// Check JWT secret
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is missing in .env');
    process.exit(1);
}


// Middleware
app.use(express.json());
app.use(cookieParser());


// Health check
app.get('/health', (req, res) => {

    res.status(200).json({
        status: 'OK',
        message: 'Server is running'
    });

});


// API routes
app.use('/api/auth', authRoute);
app.use('/api/users', userRoute);


// Unknown route handler
app.use((req, res, next) => {

    const error = new Error('Route not found');
    error.statusCode = 404;

    next(error);

});


// Error handler
app.use(errorMiddleware);


// Start server after database connection
const startServer = async () => {

    try {

        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {

        console.error('Server startup failed:', error.message);
        process.exit(1);

    }

};


startServer();
