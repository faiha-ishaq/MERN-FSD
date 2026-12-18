
const mongoose = require('mongoose');

const {
    getAllUsers,
    getUserById,
    getRequestsByUser,
    deleteUser
} = require('../service/userServices');

// Get all users
const getUsers = async (req, res, next) => {
    try {
        const users = await getAllUsers();

        res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            count: users.length,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// Get one user
const getUser = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid user id');
            error.statusCode = 400;
            throw error;
        }

        const user = await getUserById(req.params.id);

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'User fetched successfully',
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// Get requests of one user
const getUserRequests = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid user id');
            error.statusCode = 400;
            throw error;
        }

        const user = await getUserById(req.params.id);

        if (!user) {
            const error = new Error('User not found');
            error.statusCode = 404;
            throw error;
        }

        const requests = await getRequestsByUser(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Requests fetched successfully',
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// Delete user and their requests
const removeUser = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid user id');
            error.statusCode = 400;
            throw error;
        }

        const deletedRequests = await deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: 'User and their requests deleted successfully',
            deletedRequests
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getUsers,
    getUser,
    getUserRequests,
    removeUser
};
