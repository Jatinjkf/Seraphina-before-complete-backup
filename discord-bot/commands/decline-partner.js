const { SlashCommandBuilder } = require('discord.js');
const UserPreferences = require('../models/UserPreferences');
const { getMessage } = require('../utils/personality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('decline-partner')
        .setDescription('Decline a partnership invitation'),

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
        const partner = await interaction.client.users.fetch(partnerId);

        // Clear the invite
        await UserPreferences.findOneAndUpdate(
            { userId },
            { $unset: { pendingPartnerInvite: "" } }
        );

        await interaction.reply({
            content: await getMessage('partner', 'invitationDeclined', {
                partner: partner.tag
            }),
            ephemeral: true,
        });

        // Optionally notify the inviter
        try {
            const dmChannel = await partner.createDM();
            await dmChannel.send(
                await getMessage('partner', 'invitationWasDeclined', {
                    user: interaction.user.tag
                })
            );
        } catch (error) {
            console.error('Failed to send DM:', error);
        }
    },
};
