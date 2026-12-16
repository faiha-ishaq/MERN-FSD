
const express = require('express');

const router = express.Router();

const userController = require('../controller/userController');

// 1. Add User
router.post('/', userController.addUser);

// 2. Get All Users
router.get('/', userController.getAllUsers);

// 3. Get A User by ID
router.get('/:id', userController.getAUser);

// 4. Update User
router.patch('/:id', userController.updateUser);

// 5. Delete User
router.delete('/:id', userController.deleteUser);

module.exports = router;
