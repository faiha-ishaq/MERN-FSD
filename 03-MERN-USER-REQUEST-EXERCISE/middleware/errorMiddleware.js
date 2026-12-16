
const errorMiddleware = (err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';

    // Mongoose validation errors
    if (err.name === 'ValidationError') {

        statusCode = 400;
        message = 'Validation failed';

        const errors = Object.values(err.errors).map(
            item => item.message
        );

        return res.status(statusCode).json({
            success: false,
            message,
            errors
        });
    }

    // Duplicate email
    if (err.code === 11000) {

        statusCode = 409;
        message = 'Email already exists';

    }

    // Invalid MongoDB ObjectId
    if (err.name === 'CastError') {

        statusCode = 400;
        message = 'Invalid user id';

    }

    // JWT errors
    if (err.name === 'TokenExpiredError') {

        statusCode = 401;
        message = 'Token expired, please login again';

    }

    if (err.name === 'JsonWebTokenError') {

        statusCode = 401;
        message = 'Invalid token';

    }

    // Unknown errors
    if (statusCode >= 500) {

        statusCode = 500;
        message = 'Internal server error';

    }

    res.status(statusCode).json({
        success: false,
        message
    });

};

module.exports = errorMiddleware;
