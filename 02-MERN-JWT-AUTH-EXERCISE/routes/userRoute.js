
const express = require('express');
const router = express.Router();

const {
    getUsers,
    getUser,
    updateUserDetails,
    deleteUserDetails
} = require('../controller/userController');

const {
    protect,
    authorizeRoles,
    ownProfileOrAdmin
} = require('../middleware/authMiddleware');


// ADMIN only
router.get('/', protect, authorizeRoles('ADMIN'), getUsers);


// Own profile or ADMIN
router.get('/:id', protect, ownProfileOrAdmin, getUser);

router.patch('/:id', protect, ownProfileOrAdmin, updateUserDetails);


// ADMIN only
router.delete('/:id', protect, authorizeRoles('ADMIN'), deleteUserDetails);


module.exports = router;
