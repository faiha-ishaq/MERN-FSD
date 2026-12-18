
const express = require('express');
const router = express.Router();

const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const {
    getUsers,
    getUser,
    getUserRequests,
    removeUser
} = require('../controller/userController');

router.use(protect, authorizeRoles('ADMIN'));

router.get('/', getUsers);

// Keep the requests route before the general user ID route
router.get('/:id/requests', getUserRequests);

router.get('/:id', getUser);

router.delete('/:id', removeUser);

module.exports = router;
