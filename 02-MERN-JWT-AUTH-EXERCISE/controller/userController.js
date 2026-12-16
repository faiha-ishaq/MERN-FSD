
const {
    getAllUsers,
    getUserById,
    updateUser,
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

        const user = await getUserById(req.params.id);

        res.status(200).json({
            success: true,
            message: 'User fetched successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// Update user
const updateUserDetails = async (req, res, next) => {
    try {

        if (Object.keys(req.body).length === 0) {
            const error = new Error('No fields provided to update');
            error.statusCode = 400;
            throw error;
        }

        // USER cannot change role
        if (
            req.user.role !== 'ADMIN' &&
            Object.prototype.hasOwnProperty.call(req.body, 'role')
        ) {
            const error = new Error('Only ADMIN can change a role');
            error.statusCode = 403;
            throw error;
        }

        // Allow only these fields
        const allowedFields = [
            'name',
            'email',
            'password',
            'age',
            'role'
        ];

        const updateData = {};

        Object.keys(req.body).forEach(key => {
            if (allowedFields.includes(key)) {
                updateData[key] = req.body[key];
            }
        });

        if (Object.keys(updateData).length === 0) {
            const error = new Error('No fields provided to update');
            error.statusCode = 400;
            throw error;
        }

        const user = await updateUser(req.params.id, updateData);

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: user
        });

    } catch (error) {
        next(error);
    }
};


// Delete user
const deleteUserDetails = async (req, res, next) => {
    try {

        await deleteUser(req.params.id);

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getUsers,
    getUser,
    updateUserDetails,
    deleteUserDetails
};
