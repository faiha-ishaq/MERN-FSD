
const errorMiddleware = (err, req, res, next) => {

    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";
    let errors = err.errors;

    // 1. Mongoose validation errors
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = "Validation failed";

        errors = Object.values(err.errors).map(
            error => error.message
        );
    }

    // 2. Duplicate email error
    if (err.code === 11000) {
        statusCode = 409;
        message = "Email already exists";
        errors = undefined;
    }

    // 3. Invalid MongoDB ID
    if (err.name === 'CastError') {
        statusCode = 400;
        message = "Invalid ID";
    }

    // Send error response
    res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors })
    });
};

module.exports = errorMiddleware;
