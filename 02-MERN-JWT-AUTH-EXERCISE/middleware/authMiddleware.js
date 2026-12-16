
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../model/userSchema');


// Verify login
const protect = async (req, res, next) => {
    try {

        const token = req.cookies.token;

        if (!token) {
            const error = new Error('Not authorized, please login');
            error.statusCode = 401;
            throw error;
        }

        let decoded;

        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {

            if (error.name === 'TokenExpiredError') {
                const err = new Error('Token expired, please login again');
                err.statusCode = 401;
                throw err;
            }

            const err = new Error('Invalid token');
            err.statusCode = 401;
            throw err;
        }

        const user = await User.findById(decoded.id);

        if (!user) {
            const error = new Error('User no longer exists');
            error.statusCode = 401;
            throw error;
        }

        req.user = user;

        next();

    } catch (error) {
        next(error);
    }
};


// Check user role
const authorizeRoles = (...roles) => {

    return (req, res, next) => {

        if (!roles.includes(req.user.role)) {
            const error = new Error('Access denied: ADMIN role required');
            error.statusCode = 403;
            return next(error);
        }

        next();
    };

};


// Check own profile or ADMIN
const ownProfileOrAdmin = (req, res, next) => {

    if (!mongoose.isValidObjectId(req.params.id)) {
        const error = new Error('Invalid user id');
        error.statusCode = 400;
        return next(error);
    }

    if (
        req.user.role === 'ADMIN' ||
        req.user._id.toString() === req.params.id
    ) {
        return next();
    }

    const error = new Error(
        'Access denied: you can only access your own profile'
    );

    error.statusCode = 403;
    next(error);

};


module.exports = {
    protect,
    authorizeRoles,
    ownProfileOrAdmin
};
