const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const Reminder = require('../models/Reminder');
const { formatDate, formatFrequency } = require('../utils/dateFormatter');
const { getMessage } = require('../utils/personality');
const { getUserAndPartner } = require('../utils/partnerUtils');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('list')
        .setDescription('View your learning ledger'),

    async execute(interaction) {
        await interaction.deferReply();

        const userIds = await getUserAndPartner(interaction.user.id);
        const isPartnership = userIds.length > 1;

        // Get all reminders for user (and partner if exists)
        const reminders = await Reminder.find({
            userId: { $in: userIds }
        }).sort({ frequency: 1, itemName: 1 });

        if (reminders.length === 0) {
            await interaction.editReply(await getMessage('list', 'empty'));
            return;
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

            // Add owner indicator for partnership
            const ownerTag = isPartnership && reminder.userId !== interaction.user.id ? ' 👥' : '';

            grouped[reminder.frequency].push({
                name: displayName + ownerTag,
                next: formatDate(reminder.nextReminder),
            });
        }

        // Build ledger message
        const header = await getMessage('list', 'header');
        let ledger = header + '\n';

        // Order frequencies
        const frequencyOrder = ['daily', 'every2days', 'every3days', 'weekly', 'biweekly', 'monthly'];

        for (const freq of frequencyOrder) {
            if (grouped[freq]) {
                ledger += `\n**═══ ${formatFrequency(freq)} ═══**\n`;

                for (const item of grouped[freq]) {
                    ledger += `• ${item.name} *(Next: ${item.next})*\n`;
                }
            }
        }

        const footer = await getMessage('list', 'footer');
        ledger += '\n' + footer;

        if (isPartnership) {
            ledger += '\n\n*👥 = Partner\'s item*';
        }

        // Create embed
        const embed = new EmbedBuilder()
            .setColor('#9333ea')
            .setDescription(ledger)
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
