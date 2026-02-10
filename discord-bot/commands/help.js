const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getMaidName } = require('../utils/personality');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('Get help with Seraphina\'s commands'),

    async execute(interaction) {
        await interaction.deferReply();

        const maidName = await getMaidName();

        const embed = new EmbedBuilder()
            .setColor('#9333ea')
            .setTitle(`🎀 ${maidName} - Command Guide`)
            .setDescription(`Welcome! Here are all the commands at your disposal~`)
            .addFields(
                {
                    name: '📸 Learning Commands',
                    value: [
                        '`/upload <caption>` - Upload an image to learn (daily by default)',
                        '`/list` - View your learning ledger',
                        '`/view <item>` - See image for a specific item',
                        '`/move <item> <frequency>` - Change reminder frequency',
                        '`/rename <old> <new>` - Rename an item',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '📦 Archive Commands',
                    value: [
                        '`/archive <item>` - Mark item as mastered',
                        '`/unarchive <item>` - Restore from archive',
                        '`/view-archive` - See all mastered items',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '💑 Partner Commands',
                    value: [
                        '`/partner @user` - Invite learning partner',
                        '`/accept-partner` - Accept invitation',
                        '`/decline-partner` - Decline invitation',
                        '`/unpartner` - Leave partnership',
                        '`/view-partner` - See current partner',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '🔧 Management Commands',
                    value: [
                        '`/delete <item>` - Permanently remove an item',
                        '`/stats` - View your learning progress',
                        '`/settings` - Change your preferences',
                        '`/setup-channel` - Set auto-detection channel',
                        '`/help` - Show this help message',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '⏰ Reminder Frequencies',
                    value: [
                        '• **Daily** - Every day',
                        '• **Every 2 Days** - Every 2 days',
                        '• **Every 3 Days** - Every 3 days',
                        '• **Weekly** - Every 7 days',
                        '• **Bi-weekly** - Every 14 days',
                        '• **Monthly** - Every 30 days',
                    ].join('\n'),
                    inline: false,
                },
                {
                    name: '💡 Tips',
                    value: [
                        '• Reminders are sent daily at 12:00 AM IST',
                        '• Items with duplicate names get auto-serial numbers (#1, #2, etc.)',
                        '• Use autocomplete to easily find your items',
                        '• Archive mastered items to track your progress!',
                        '• Partner with friends to learn together!',
                        '• Post images in learning channel for auto-detection!',
                    ].join('\n'),
                    inline: false,
                }
            )
            .setFooter({ text: `${maidName} is devoted to your learning journey~ ✨` })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
