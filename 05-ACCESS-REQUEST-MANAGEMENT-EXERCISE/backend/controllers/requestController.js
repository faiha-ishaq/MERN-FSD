
const AccessRequest = require('../models/AccessRequest');

// 1. Submit a new access request
const createRequest = async (req, res) => {
    try {
        const { accessType, resourceName, reason } = req.body;

        if (!accessType || !resourceName || !reason) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required request details.'
            });
        }

        const request = await AccessRequest.create({
            requester: req.user._id,
            accessType,
            resourceName,
            reason
        });

        return res.status(201).json({
            success: true,
            message: 'Access request submitted successfully.',
            request
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: 'You already have a pending access request.'
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 2. View requests submitted by the logged-in requester
const getMyRequests = async (req, res) => {
    try {
        const requests = await AccessRequest.find({
            requester: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 3. Approver views all requests
const getAllRequests = async (req, res) => {
    try {
        const requests = await AccessRequest.find()
            .populate('requester', 'name email')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 4. Approve a request
const approveRequest = async (req, res) => {
    try {
        const request = await AccessRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'PENDING'
            },
            {
                status: 'APPROVED',
                reviewedBy: req.user._id,
                reviewedAt: new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Pending request not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Request approved successfully.',
            request
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 5. Reject a request
const rejectRequest = async (req, res) => {
    try {
        const request = await AccessRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'PENDING'
            },
            {
                status: 'REJECTED',
                reviewedBy: req.user._id,
                reviewedAt: new Date()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Pending request not found.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Request rejected successfully.',
            request
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createRequest,
    getMyRequests,
    getAllRequests,
    approveRequest,
    rejectRequest
};
