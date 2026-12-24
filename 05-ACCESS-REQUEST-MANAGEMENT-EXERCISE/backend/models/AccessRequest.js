
const mongoose = require('mongoose');

const accessRequestSchema = new mongoose.Schema({

    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    accessType: {
        type: String,
        required: true,
        trim: true
    },

    resourceName: {
        type: String,
        required: true,
        trim: true
    },

    reason: {
        type: String,
        required: true,
        trim: true
    },

    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    },

    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },

    reviewedAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

// Only ONE pending request per requester
accessRequestSchema.index(
    { requester: 1 },
    {
        unique: true,
        partialFilterExpression: { status: 'PENDING' }
    }
);

const AccessRequest = mongoose.model('AccessRequest', accessRequestSchema);

module.exports = AccessRequest;
