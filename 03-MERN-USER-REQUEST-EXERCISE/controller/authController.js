
const { registerUser, loginUser } = require('../service/authServices');
const generateToken = require('../utils/generateToken');


// Cookie configuration
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
};


// Register
const register = async (req, res, next) => {
    try {

        const user = await registerUser(req.body);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// Login
const login = async (req, res, next) => {
    try {

        const { email, password } = req.body;

        if (!email || !password) {
            const error = new Error('Email and password are required');
            error.statusCode = 400;
            throw error;
        }

        const user = await loginUser(email, password);

        const token = generateToken(user._id);

        res.cookie('token', token, cookieOptions);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// Logout

const logout = (req, res) => {

    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/'
    });

    res.status(200).json({
        success: true,
        message: 'Logged out successfully'
    });

};


// Current logged-in user
const me = (req, res) => {

    res.status(200).json({
        success: true,
        data: req.user
    });

};


module.exports = {
    register,
    login,
    logout,
    me
};
