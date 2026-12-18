
const mongoose = require('mongoose');
const Request = require('../model/requestSchema');

const {
    createRequest,
    getMyRequests,
    getAllRequests,
    getRequestById
} = require('../service/requestServices');

const editableFields = [
    'loanType',
    'amount',
    'tenureMonths',
    'purpose'
];

// Create request
const createNewRequest = async (req, res, next) => {
    try {
        const request = await createRequest({
            user: req.user._id,
            loanType: req.body.loanType,
            amount: req.body.amount,
            tenureMonths: req.body.tenureMonths,
            purpose: req.body.purpose
        });

        res.status(201).json({
            success: true,
            message: 'Request created successfully',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Get logged-in user's requests
const getMyRequestList = async (req, res, next) => {
    try {
        const requests = await getMyRequests(req.user._id);

        res.status(200).json({
            success: true,
            message: 'Requests fetched successfully',
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Get all requests
const getAllRequestList = async (req, res, next) => {
    try {
        const requests = await getAllRequests();

        res.status(200).json({
            success: true,
            message: 'Requests fetched successfully',
            count: requests.length,
            data: requests
        });
    } catch (error) {
        next(error);
    }
};

// Get one request
const getSingleRequest = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid request id');
            error.statusCode = 400;
            throw error;
        }

        const request = await getRequestById(req.params.id);

        if (!request) {
            const error = new Error('Request not found');
            error.statusCode = 404;
            throw error;
        }

        const isOwner = request.user._id.equals(req.user._id);
        const isAdmin = req.user.role === 'ADMIN';

        if (!isOwner && !isAdmin) {
            const error = new Error(
                'Access denied: you can only access your own requests'
            );
            error.statusCode = 403;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: 'Request fetched successfully',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Edit request (owner only, PENDING only)
const updateRequest = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid request id');
            error.statusCode = 400;
            throw error;
        }

        const request = await Request.findById(req.params.id);

        if (!request) {
            const error = new Error('Request not found');
            error.statusCode = 404;
            throw error;
        }

        if (!request.user.equals(req.user._id)) {
            const error = new Error(
                'Access denied: only the owner can edit or cancel this request'
            );
            error.statusCode = 403;
            throw error;
        }

        if (request.status !== 'PENDING') {
            const error = new Error(
                `Request is already ${request.status} and cannot be changed`
            );
            error.statusCode = 409;
            throw error;
        }

        const keys = Object.keys(req.body || {});

        if (keys.length === 0) {
            const error = new Error('No fields provided to update');
            error.statusCode = 400;
            throw error;
        }

        const invalidKeys = keys.filter(
            key => !editableFields.includes(key)
        );

        if (invalidKeys.length > 0) {
            const error = new Error(
                'Only loanType, amount, tenureMonths and purpose can be edited'
            );
            error.statusCode = 400;
            throw error;
        }

        keys.forEach(key => {
            request[key] = req.body[key];
        });

        await request.save();

        res.status(200).json({
            success: true,
            message: 'Request updated successfully',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// Cancel request (owner only)
const cancelRequest = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid request id');
            error.statusCode = 400;
            throw error;
        }

        const request = await Request.findById(req.params.id);

        if (!request) {
            const error = new Error('Request not found');
            error.statusCode = 404;
            throw error;
        }

        if (!request.user.equals(req.user._id)) {
            const error = new Error(
                'Access denied: only the owner can edit or cancel this request'
            );
            error.statusCode = 403;
            throw error;
        }

        if (request.status !== 'PENDING') {
            const error = new Error(
                `Request is already ${request.status} and cannot be changed`
            );
            error.statusCode = 409;
            throw error;
        }

        request.status = 'CANCELLED';
        await request.save();

        res.status(200).json({
            success: true,
            message: 'Request cancelled successfully',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

// ADMIN: Approve or reject request
const decideRequest = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            const error = new Error('Invalid request id');
            error.statusCode = 400;
            throw error;
        }

        const request = await Request.findById(req.params.id);

        if (!request) {
            const error = new Error('Request not found');
            error.statusCode = 404;
            throw error;
        }

        if (request.status !== 'PENDING') {
            const error = new Error(
                `Request is already ${request.status} and cannot be changed`
            );
            error.statusCode = 409;
            throw error;
        }

        const { status, remarks } = req.body || {};

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            const error = new Error(
                'Status must be APPROVED or REJECTED'
            );
            error.statusCode = 400;
            throw error;
        }

        if (status === 'REJECTED' && !remarks?.trim()) {
            const error = new Error(
                'Remarks are required when rejecting a request'
            );
            error.statusCode = 400;
            throw error;
        }

        request.status = status;
        request.remarks = remarks ? remarks.trim() : '';
        request.reviewedBy = req.user._id;
        request.reviewedAt = new Date();

        await request.save();

        res.status(200).json({
            success: true,
            message: status === 'APPROVED'
                ? 'Request approved successfully'
                : 'Request rejected successfully',
            data: request
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createNewRequest,
    getMyRequestList,
    getAllRequestList,
    getSingleRequest,
    updateRequest,
    cancelRequest,
    decideRequest
};
