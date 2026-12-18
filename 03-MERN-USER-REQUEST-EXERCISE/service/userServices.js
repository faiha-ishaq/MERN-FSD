
const User = require('../model/userSchema');
const Request = require('../model/requestSchema');

const getAllUsers = async () => {
    return await User.find();
};

const getUserById = async (id) => {
    return await User.findById(id);
};

const getRequestsByUser = async (userId) => {
    return await Request.find({ user: userId })
        .populate('user', 'name email role')
        .sort({ createdAt: -1 });
};

const deleteUser = async (id) => {
    const user = await User.findById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    if (user.role === 'ADMIN') {
        const error = new Error('ADMIN account cannot be deleted');
        error.statusCode = 403;
        throw error;
    }

    const result = await Request.deleteMany({ user: id });

    await User.findByIdAndDelete(id);

    return result.deletedCount;
};

module.exports = {
    getAllUsers,
    getUserById,
    getRequestsByUser,
    deleteUser
};
