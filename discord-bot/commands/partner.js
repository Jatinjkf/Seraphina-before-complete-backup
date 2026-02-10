const { SlashCommandBuilder } = require('discord.js');
const UserPreferences = require('../models/UserPreferences');
const { getMessage } = require('../utils/personality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('partner')
        .setDescription('Invite someone to share your learning ledger')
        .addUserOption(option =>
            option
                .setName('user')
                .setDescription('The user you want to partner with')
                .setRequired(true)
        ),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('user');
        const senderId = interaction.user.id;

        // Check if trying to partner with self
        if (targetUser.id === senderId) {
            await interaction.reply({
                content: await getMessage('partner', 'cannotPartnerSelf'),
                ephemeral: true,
            });
            return;
        }

        // Check if sender already has a partner
        const senderPrefs = await UserPreferences.findOne({ userId: senderId });
        if (senderPrefs?.partnerId) {
            const partner = await interaction.client.users.fetch(senderPrefs.partnerId);
            await interaction.reply({
                content: await getMessage('partner', 'alreadyHasPartner', {
                    partner: partner.tag
                }),
                ephemeral: true,
            });
            return;
        }

        // Check if target already has a partner
        const targetPrefs = await UserPreferences.findOne({ userId: targetUser.id });
        if (targetPrefs?.partnerId) {
            await interaction.reply({
                content: await getMessage('partner', 'targetHasPartner', {
                    user: targetUser.tag
                }),
                ephemeral: true,
            });
            return;
        }

        // Check if target already has a pending invite
        if (targetPrefs?.pendingPartnerInvite?.from) {
            await interaction.reply({
                content: await getMessage('partner', 'targetHasPendingInvite', {
                    user: targetUser.tag
                }),
                ephemeral: true,
            });
            return;
        }

        // Send invitation
        await UserPreferences.findOneAndUpdate(
            { userId: targetUser.id },
            {
                $set: {
                    pendingPartnerInvite: {
                        from: senderId,
                        timestamp: new Date(),
                    }
                }
            },
            { upsert: true }
        );

        // Notify target user
        try {
            const dmChannel = await targetUser.createDM();
            await dmChannel.send(
                await getMessage('partner', 'invitationReceived', {
                    sender: interaction.user.tag
                })
            );
        } catch (error) {
            console.error('Failed to send DM:', error);
        }

        // Confirm to sender
        await interaction.reply({
            content: await getMessage('partner', 'invitationSent', {
                user: targetUser.tag
            }),
            ephemeral: true,
        });
    },
};
