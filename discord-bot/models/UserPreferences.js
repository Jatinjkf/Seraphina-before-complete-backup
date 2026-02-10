const mongoose = require('mongoose');

const userPreferencesSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    learningChannelId: {
        type: String,
        default: null,
    },
    // Partner Learning System
    partnerId: {
        type: String,
        default: null,
        index: true,
    },
    pendingPartnerInvite: {
        from: {
            type: String,
            default: null,
        },
        timestamp: {
            type: Date,
            default: null,
        },
    },
    honorific: {
        type: String,
        default: 'Master',
    },
    isFirstTime: {
        type: Boolean,
        default: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Update timestamp on save
userPreferencesSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

module.exports = mongoose.model('UserPreferences', userPreferencesSchema);
