
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';

    let errors;

    // Mongoose validation errors
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation failed';

        errors = Object.values(err.errors).map(
            item => item.message
        );
    }

    // Duplicate email
    if (err.code === 11000) {
        statusCode = 409;
        message = 'Email already exists';
    }

    // Invalid MongoDB ID
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid user id';
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }

    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired, please login again';
    }

    if (statusCode >= 500) {
        statusCode = 500;
        message = 'Internal server error';
    }

    const response = {
        success: false,
        message
    };

    if (errors) {
        response.errors = errors;
    }

    res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
