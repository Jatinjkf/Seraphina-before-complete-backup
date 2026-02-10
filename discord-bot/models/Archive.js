const mongoose = require('mongoose');

const archiveSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        index: true,
    },
    itemName: {
        type: String,
        required: true,
    },
    imageUrl: {
        type: String,
        required: true,
    },
    originalFrequency: {
        type: String,
        enum: ['daily', 'every2days', 'every3days', 'weekly', 'biweekly', 'monthly'],
    },
    archivedAt: {
        type: Date,
        default: Date.now,
    },
    learnedAt: {
        type: Date,
        default: Date.now,
    },
});

// Index for faster queries
archiveSchema.index({ userId: 1, archivedAt: -1 });

module.exports = mongoose.model('Archive', archiveSchema);
