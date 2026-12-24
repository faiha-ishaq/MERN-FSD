
const express = require('express');
const router = express.Router();

const {
    createRequest,
    getMyRequests,
    getAllRequests,
    approveRequest,
    rejectRequest
} = require('../controllers/requestController');

const { protect, authorize } = require('../middleware/authMiddleware');

// REQUESTER routes
router.post('/', protect, authorize('REQUESTER'), createRequest);
router.get('/my', protect, authorize('REQUESTER'), getMyRequests);

// APPROVER routes
router.get('/', protect, authorize('APPROVER'), getAllRequests);
router.patch('/:id/approve', protect, authorize('APPROVER'), approveRequest);
router.patch('/:id/reject', protect, authorize('APPROVER'), rejectRequest);

module.exports = router;
