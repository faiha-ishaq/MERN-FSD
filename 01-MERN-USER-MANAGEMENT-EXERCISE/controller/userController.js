
const userService = require('../service/userServices');

// 1. Add User
const addUser = async (req, res, next) => {
    try {
        const user = await userService.addUser(req.body);

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: user
        });
    }
    catch (err) {
        next(err);
    }
};

// 2. Get All Users
const getAllUsers = async (req, res, next) => {
    try {
        const users = await userService.getAllUsers();

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    }
    catch (err) {
        next(err);
    }
};

// 3. Get A User
const getAUser = async (req, res, next) => {
    try {
        const user = await userService.getAUser(req.params.id);

        res.status(200).json({
            success: true,
            data: user
        });
    }
    catch (err) {
        next(err);
    }
};

// 4. Update User
const updateUser = async (req, res, next) => {
    try {
        const user = await userService.updateUser(
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: user
        });
    }
    catch (err) {
        next(err);
    }
};

// 5. Delete User
const deleteUser = async (req, res, next) => {
    try {
        await userService.deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });
    }
    catch (err) {
        next(err);
    }
};

// Export all controllers
module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};
