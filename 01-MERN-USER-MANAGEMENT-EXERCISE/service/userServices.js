
const User = require('../model/userSchema');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

// Helper function to create errors
const createError = (message, statusCode, errors) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    if (errors) err.errors = errors;
    return err;
};

// Validate password
const validatePassword = (password) => {
    const errors = [];

    if (typeof password !== 'string' || password.length < 8) {
        errors.push("Password must be at least 8 characters");
    }

    if (typeof password !== 'string' || !/[A-Z]/.test(password)) {
        errors.push("Password must contain an uppercase letter");
    }

    if (typeof password !== 'string' || !/[a-z]/.test(password)) {
        errors.push("Password must contain a lowercase letter");
    }

    if (typeof password !== 'string' || !/[^A-Za-z0-9\s]/.test(password)) {
        errors.push("Password must contain a special character");
    }

    return errors;
};

// 1. Add User
const addUser = async (userData) => {

    const passwordErrors = validatePassword(userData.password);

    if (passwordErrors.length > 0) {
        throw createError("Validation failed", 400, passwordErrors);
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const user = await User.create({
        ...userData,
        password: hashedPassword
    });

    return user;
};

// 2. Get All Users
const getAllUsers = async () => {
    const users = await User.find();
    return users;
};

// 3. Get A User
const getAUser = async (id) => {

    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid user ID", 400);
    }

    const user = await User.findById(id);

    if (!user) {
        throw createError("User not found", 404);
    }

    return user;
};

// 4. Update User
const updateUser = async (id, updateData) => {

    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid user ID", 400);
    }

    if (!updateData || Object.keys(updateData).length === 0) {
        throw createError("Update body cannot be empty", 400);
    }

    // Only allow these fields to be updated
    const allowedFields = ['name', 'email', 'password', 'age', 'role'];

    const invalidFields = Object.keys(updateData).filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        throw createError("Invalid fields provided", 400, invalidFields);
    }

    const user = await User.findById(id);

    if (!user) {
        throw createError("User not found", 404);
    }

    // Validate and hash new password
    if (Object.prototype.hasOwnProperty.call(updateData, 'password')) {

        const passwordErrors = validatePassword(updateData.password);

        if (passwordErrors.length > 0) {
            throw createError("Validation failed", 400, passwordErrors);
        }

        updateData.password = await bcrypt.hash(updateData.password, 10);
    }

    // Update only the fields sent
    Object.assign(user, updateData);

    await user.save();

    return user;
};

// 5. Delete User
const deleteUser = async (id) => {

    if (!mongoose.isValidObjectId(id)) {
        throw createError("Invalid user ID", 400);
    }

    const user = await User.findByIdAndDelete(id);

    if (!user) {
        throw createError("User not found", 404);
    }

    return user;
};

// Export all functions
module.exports = {
    addUser,
    getAllUsers,
    getAUser,
    updateUser,
    deleteUser
};
