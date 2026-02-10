const UserPreferences = require('../models/UserPreferences');

/**
 * Get user IDs to query (user + partner if exists)
 * @param {string} userId - User ID
 * @returns {Promise<string[]>} - Array of user IDs to query
 */
async function getUserAndPartner(userId) {
    const prefs = await UserPreferences.findOne({ userId });

    if (prefs?.partnerId) {
        return [userId, prefs.partnerId];
    }

    return [userId];
}

/**
 * Check if user has a partner
 * @param {string} userId - User ID
 * @returns {Promise<string|null>} - Partner ID or null
 */
async function getPartnerId(userId) {
    const prefs = await UserPreferences.findOne({ userId });
    return prefs?.partnerId || null;
}

module.exports = {
    getUserAndPartner,
    getPartnerId,
};
