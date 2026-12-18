
const Request = require('../model/requestSchema');

const createRequest = async (data) => {
    const request = await Request.create(data);
    return request;
};

const getMyRequests = async (userId) => {
    return await Request.find({ user: userId }).sort({ createdAt: -1 });
};

const getAllRequests = async () => {
    return await Request.find()
        .populate('user', 'name email role')
        .populate('reviewedBy', 'name email')
        .sort({ createdAt: -1 });
};

const getRequestById = async (id) => {
    return await Request.findById(id)
        .populate('user', 'name email role')
        .populate('reviewedBy', 'name email');
};

const getRequestsByUser = async (userId) => {
    return await Request.find({ user: userId })
        .populate('user', 'name email role')
        .sort({ createdAt: -1 });
};

module.exports = {
    createRequest,
    getMyRequests,
    getAllRequests,
    getRequestById,
    getRequestsByUser
};
