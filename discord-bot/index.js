const { Client, GatewayIntentBits, Collection } = require('discord.js');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const BotSettings = require('./models/BotSettings');

// Create Discord client
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

// Create command collection
client.commands = new Collection();

// Load commands
const commandsPath = path.join(__dirname, 'commands');
if (fs.existsSync(commandsPath)) {
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);

        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            console.log(`✓ Loaded command: ${command.data.name}`);
        } else {
            console.warn(`⚠ Command at ${filePath} is missing required "data" or "execute" property`);
        }
    }
}

// Connect to MongoDB
mongoose.connect(config.mongodb.uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(async () => {
        console.log('✓ Connected to MongoDB');

        // Initialize default bot settings
        await BotSettings.initializeDefaults();
        console.log('✓ Bot settings initialized');

        // Initialize reminder scheduler
        const { initializeScheduler } = require('./scheduler');
        initializeScheduler(client);
    })
    .catch(err => {
        console.error('✗ MongoDB connection error:', err);
        process.exit(1);
    });

// Bot ready event
client.once('ready', async () => {
    const maidName = await BotSettings.getSetting('maidName', 'Seraphina Lumière');
    console.log(`✓ ${maidName} is online and ready to serve!`);
    console.log(`  Logged in as: ${client.user.tag}`);
    console.log(`  Serving ${client.guilds.cache.size} server(s)`);

    // Set bot status
    client.user.setActivity('Serving Master devotedly~', { type: 'CUSTOM' });
});

// Handle interactions (slash commands)
client.on('interactionCreate', async interaction => {
    // Handle slash commands
    if (interaction.isChatInputCommand()) {
        const command = client.commands.get(interaction.commandName);

        if (!command) {
            console.error(`Command not found: ${interaction.commandName}`);
            return;
        }

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(`Error executing ${interaction.commandName}:`, error);

            const errorMessage = 'Oh dear, Master... Seraphina encountered an error. Please try again?';

            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: errorMessage, ephemeral: true });
            } else {
                await interaction.reply({ content: errorMessage, ephemeral: true });
            }
        }
    }

    // Handle button interactions
    if (interaction.isButton()) {
        // Handle first-time setup buttons, confirmation buttons, etc.
        const [action, ...params] = interaction.customId.split('_');

        try {
            switch (action) {
                case 'honorific':
                    await handleHonorificSelection(interaction, params[0]);
                    break;
                case 'confirm':
                    await handleConfirmation(interaction, params.join('_'));
                    break;
                case 'cancel':
                    await handleCancellation(interaction);
                    break;
                default:
                    console.warn(`Unknown button action: ${action}`);
            }
        } catch (error) {
            console.error(`Error handling button ${interaction.customId}:`, error);
        }
    }

    // Handle autocomplete
    if (interaction.isAutocomplete()) {
        const command = client.commands.get(interaction.commandName);

        if (command && command.autocomplete) {
            try {
                await command.autocomplete(interaction);
            } catch (error) {
                console.error(`Error in autocomplete for ${interaction.commandName}:`, error);
            }
        }
    }
});

// Load message handler for auto-detection
require('./messageHandler')(client);

// Honorific selection handler
async function handleHonorificSelection(interaction, honorific) {
    const UserPreferences = require('./models/UserPreferences');
    const { getMessage } = require('./utils/personality');

    // Map button values to honorifics
    const honorificMap = {
        master: 'Master',
        goshujin: 'Goshujin-sama',
        lord: interaction.member?.user.id ? 'My Lord' : 'My Lady', // Can add gender selection
        custom: 'Master', // Will prompt for custom in future
    };

    const selectedHonorific = honorificMap[honorific] || 'Master';

    // Save preference
    await UserPreferences.findOneAndUpdate(
        { userId: interaction.user.id },
        {
            userId: interaction.user.id,
            honorific: selectedHonorific,
            isFirstTime: false,
        },
        { upsert: true, new: true }
    );

    // Send confirmation
    const message = await getMessage('firstTime', 'confirmation', { honorific: selectedHonorific });
    await interaction.update({
        content: message,
        components: [], // Remove buttons
    });
}

// Confirmation handler
async function handleConfirmation(interaction, actionData) {
    await interaction.update({
        content: 'Confirmed, Master~',
        components: [],
    });
}

// Cancellation handler
async function handleCancellation(interaction) {
    await interaction.update({
        content: 'Cancelled, Master.',
        components: [],
    });
}

// Error handling
process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

// Login to Discord
client.login(config.discord.token)
    .then(() => {
        console.log('✓ Logging in to Discord...');
    })
    .catch(err => {
        console.error('✗ Failed to login to Discord:', err);
        process.exit(1);
    });

module.exports = client;
