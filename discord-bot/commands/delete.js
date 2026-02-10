const { SlashCommandBuilder } = require('discord.js');
const Reminder = require('../models/Reminder');
const { getMessage } = require('../utils/personality');
const { getUserAndPartner } = require('../utils/partnerUtils');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('delete')
        .setDescription('Permanently delete an item from your learning list')
        .addStringOption(option =>
            option
                .setName('item')
                .setDescription('Item name to delete')
                .setRequired(true)
                .setAutocomplete(true)
        ),

    async autocomplete(interaction) {
        const focusedValue = interaction.options.getFocused().toLowerCase();
        const userIds = await getUserAndPartner(interaction.user.id);

        const reminders = await Reminder.find({
            userId: { $in: userIds }
        }).limit(25);

        const choices = [];
        for (const reminder of reminders) {
            const hasDup = await reminder.hasDuplicates();
            const displayName = hasDup
                ? `${reminder.itemName} #${reminder.serialNumber}`
                : reminder.itemName;

            if (displayName.toLowerCase().includes(focusedValue)) {
                choices.push({ name: displayName, value: displayName });
            }
        }

        await interaction.respond(choices.slice(0, 25));
    },

    async execute(interaction) {
        const itemInput = interaction.options.getString('item');
        const userIds = await getUserAndPartner(interaction.user.id);

        // Parse item name and serial number
        const match = itemInput.match(/^(.+?)\s*#(\d+)$/);
        let itemName, serialNumber;

        if (match) {
            itemName = match[1].trim();
            serialNumber = parseInt(match[2]);
        } else {
            itemName = itemInput.trim();
            serialNumber = null;
        }

        // Find reminder
        let reminder;
        if (serialNumber) {
            reminder = await Reminder.findOne({
                userId: { $in: userIds },
                itemName,
                serialNumber,
            });
        } else {
            reminder = await Reminder.findOne({
                userId: { $in: userIds },
                itemName,
            });
        }

        if (!reminder) {
            await interaction.reply(await getMessage('delete', 'notFound', { item: itemInput }));
            return;
        }

        const hasDup = await reminder.hasDuplicates();
        const displayName = hasDup ? `${reminder.itemName} #${reminder.serialNumber}` : reminder.itemName;

        // Delete the reminder
        await Reminder.deleteOne({ _id: reminder._id });

        await interaction.reply(await getMessage('delete', 'success', { item: displayName }));
    },
};
