
const express = require('express');
const router = express.Router();

const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const {
    createNewRequest,
    getMyRequestList,
    getAllRequestList,
    getSingleRequest,
    updateRequest,
    cancelRequest,
    decideRequest
} = require('../controller/requestController');

// USER routes
router.post('/', protect, authorizeRoles('USER'), createNewRequest);
router.get('/my', protect, authorizeRoles('USER'), getMyRequestList);

// ADMIN route
router.get('/', protect, authorizeRoles('ADMIN'), getAllRequestList);

// Owner or ADMIN can read one request
router.get('/:id', protect, getSingleRequest);

// Owner only can edit or cancel
router.patch('/:id', protect, updateRequest);
router.patch('/:id/cancel', protect, cancelRequest);

// ADMIN can approve or reject
router.patch(
    '/:id/status',
    protect,
    authorizeRoles('ADMIN'),
    decideRequest
);

module.exports = router;
