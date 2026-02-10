const { SlashCommandBuilder } = require('discord.js');
const UserPreferences = require('../models/UserPreferences');
const { getMessage } = require('../utils/personality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('accept-partner')
        .setDescription('Accept a partnership invitation'),

    async execute(interaction) {
        const userId = interaction.user.id;

        // Check if user has a pending invite
        const userPrefs = await UserPreferences.findOne({ userId });

        if (!userPrefs?.pendingPartnerInvite?.from) {
            await interaction.reply({
                content: await getMessage('partner', 'noPendingInvite'),
                ephemeral: true,
            });
            return;
        }

        const partnerId = userPrefs.pendingPartnerInvite.from;

        // Check if inviter still doesn't have a partner (they might have partnered with someone else)
        const partnerPrefs = await UserPreferences.findOne({ userId: partnerId });
        if (partnerPrefs?.partnerId) {
            await interaction.reply({
                content: await getMessage('partner', 'inviterAlreadyPartnered'),
                ephemeral: true,
            });

            // Clear the stale invite
            await UserPreferences.findOneAndUpdate(
                { userId },
                { $unset: { pendingPartnerInvite: "" } }
            );
            return;
        }

        // Create partnership (update both users)
        await UserPreferences.findOneAndUpdate(
            { userId },
            {
                partnerId: partnerId,
                $unset: { pendingPartnerInvite: "" }
            }
        );

        await UserPreferences.findOneAndUpdate(
            { userId: partnerId },
            { partnerId: userId }
        );

        // Get partner details for confirmation
        const partner = await interaction.client.users.fetch(partnerId);

        // Notify both users
        await interaction.reply({
            content: await getMessage('partner', 'partnershipAccepted', {
                partner: partner.tag
            }),
        });

        // Notify the original inviter
        try {
            const dmChannel = await partner.createDM();
            await dmChannel.send(
                await getMessage('partner', 'partnershipConfirmed', {
                    partner: interaction.user.tag
                })
            );
        } catch (error) {
            console.error('Failed to send DM to partner:', error);
        }
    },
};
