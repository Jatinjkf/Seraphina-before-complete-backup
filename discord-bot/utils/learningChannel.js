const { ChannelType } = require('discord.js');

/**
 * Parse image message to extract item name and frequency
 * Format: "Item Name [frequency]" or just "Item Name"
 * @param {string} content - Message content
 * @returns {object} - { itemName, frequency }
 */
function parseImageMessage(content) {
    // Extract frequency if specified in brackets: [daily], [weekly], etc.
    const frequencyMatch = content.match(/\[(daily|every2days|every3days|weekly|biweekly|monthly)\]/i);

    let frequency = 'daily'; // Default
    let itemName = content.trim();

    if (frequencyMatch) {
        frequency = frequencyMatch[1].toLowerCase();
        // Remove the frequency tag from item name
        itemName = content.replace(/\[.*?\]/g, '').trim();
    }

    return { itemName, frequency };
}

/**
 * Check if channel is a learning channel
 * @param {Channel} channel
 * @param {string} userId
 * @returns {boolean}
 */
async function isLearningChannel(channel, userId) {
    const UserPreferences = require('../models/UserPreferences');

    const prefs = await UserPreferences.findOne({ userId });

    if (!prefs || !prefs.learningChannelId) {
        return false;
    }

    return channel.id === prefs.learningChannelId;
}

/**
 * Copy image to storage channel (or use original if not configured)
 * @param {Message} message - Original message with attachment
 * @param {Client} client - Discord client
 * @returns {Object} - { channelId, messageId } for storage
 */
async function copyToStorageChannel(message, client) {
    const BotSettings = require('../models/BotSettings');

    // Get storage channel ID from settings
    const storageChannelId = await BotSettings.getSetting('storageChannelId');

    // If storage channel not configured, use original message location
    if (!storageChannelId) {
        console.log('⚠️ Storage channel not configured - using original message location');
        return {
            channelId: message.channel.id,
            messageId: message.id,
        };
    }

    const storageChannel = await client.channels.fetch(storageChannelId);

    if (!storageChannel) {
        console.log('⚠️ Storage channel not found - using original message location');
        return {
            channelId: message.channel.id,
            messageId: message.id,
        };
    }

    // Get the attachment
    const attachment = message.attachments.first();

    if (!attachment) {
        throw new Error('No attachment found');
    }

    // Send to storage channel with metadata
    const storageMessage = await storageChannel.send({
        content: `**User:** ${message.author.tag} (${message.author.id})\n**Original:** ${message.url}`,
        files: [attachment.url],
    });

    return {
        channelId: storageMessage.channel.id,
        messageId: storageMessage.id,
    };
}

/**
 * Delete message after delay
 * @param {Message} message
 * @param {number} delayMs - Delay in milliseconds
 */
async function deleteAfterDelay(message, delayMs = 60000) {
    setTimeout(async () => {
        try {
            if (message.deletable) {
                await message.delete();
            }
        } catch (error) {
            console.error('Failed to delete message:', error);
        }
    }, delayMs);
}

/**
 * Update pinned ledger message
 * @param {Channel} channel
 * @param {string} userId
 */
async function updateLedger(channel, userId) {
    const Reminder = require('../models/Reminder');
    const { formatDate } = require('./dateFormatter');
    const { getMaidName } = require('./personality');
    const { getUserAndPartner } = require('./partnerUtils');

    // Get user and partner IDs
    const userIds = await getUserAndPartner(userId);
    const isPartnership = userIds.length > 1;

    // Get all reminders for user (and partner if exists)
    const reminders = await Reminder.find({
        userId: { $in: userIds }
    }).sort({ frequency: 1, itemName: 1 });

    if (reminders.length === 0) {
        return; // No ledger needed if no items
    }

    // Group by frequency
    const grouped = {};
    for (const reminder of reminders) {
        if (!grouped[reminder.frequency]) {
            grouped[reminder.frequency] = [];
        }

        const hasDup = await reminder.hasDuplicates();
        const displayName = hasDup
            ? `${reminder.itemName} #${reminder.serialNumber}`
            : reminder.itemName;

        // Add owner tag for partnerships
        const ownerTag = isPartnership && reminder.userId !== userId ? ' 👥' : '';

        grouped[reminder.frequency].push({
            name: displayName + ownerTag,
            next: formatDate(reminder.nextReminder),
        });
    }

    // Build ledger message
    const maidName = await getMaidName();
    let ledgerText = `╔═══════════════════════════════════════╗\n`;
    ledgerText += `║   🎀 ${maidName}'s Learning Ledger 🎀   ║\n`;
    ledgerText += `╚═══════════════════════════════════════╝\n\n`;

    const frequencyLabels = {
        daily: '📌 Daily',
        every2days: '📌 Every 2 Days',
        every3days: '📌 Every 3 Days',
        weekly: '📌 Weekly',
        biweekly: '📌 Bi-weekly',
        monthly: '📌 Monthly',
    };

    for (const [freq, items] of Object.entries(grouped)) {
        ledgerText += `**${frequencyLabels[freq] || freq}**\n`;
        items.forEach(item => {
            ledgerText += `• ${item.name} *(Next: ${item.next})*\n`;
        });
        ledgerText += `\n`;
    }

    ledgerText += `\n✨ *Use reactions to manage your items, Master~*\n`;
    ledgerText += `🗑️ Delete | 📦 Archive | ⏰ Change Frequency`;

    if (isPartnership) {
        ledgerText += `\n\n*👥 = Partner's item*`;
    }

    // Find existing ledger message or create new one
    const messages = await channel.messages.fetch({ limit: 100 });
    const existingLedger = messages.find(m =>
        m.author.id === channel.client.user.id &&
        m.content.includes("Learning Ledger")
    );

    if (existingLedger) {
        // Update existing
        await existingLedger.edit(ledgerText);
    } else {
        // Create new and pin
        const newLedger = await channel.send(ledgerText);
        await newLedger.pin();

        // Add reaction buttons
        await newLedger.react('🗑️');
        await newLedger.react('📦');
        await newLedger.react('⏰');
    }
}

module.exports = {
    parseImageMessage,
    isLearningChannel,
    copyToStorageChannel,
    deleteAfterDelay,
    updateLedger,
};
