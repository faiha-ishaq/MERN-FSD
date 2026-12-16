
const User = require('../model/userSchema');


// Get all users
const getAllUsers = async () => {
    return await User.find();
};


// Get one user
const getUserById = async (id) => {
    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};


// Update user
const updateUser = async (id, updateData) => {

    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    Object.keys(updateData).forEach(key => {
        user[key] = updateData[key];
    });

    await user.save();

    return user;
};


// Delete user
const deleteUser = async (id) => {

    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    await User.findByIdAndDelete(id);

    return user;
};


module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser
};
