# 🎀 Seraphina Lumière - Discord Learning Reminder Bot

> *"Your devoted maid, ready to illuminate your path to knowledge~"*

An elegant Discord bot with a submissive maid personality that helps you learn through spaced repetition with visual aids. Upload images of things you want to remember, and Seraphina will remind you at customizable intervals.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

### Phase 1 (Current)
- 📸 **Image-based Learning** - Upload images with captions
- ⏰ **Smart Reminders** - Daily reminders at 12:00 AM IST
- 📋 **Organized Ledger** - View items by frequency
- 🗄️ **Archive System** - Mark items as mastered
- 👤 **Personal Honorific** - Choose how Seraphina addresses you
- 🔢 **Duplicate Handling** - Auto-serial numbers for duplicate item names
- 🎭 **Maid Personality** - Elegant, devoted, and polite responses

###Phase 2 (Planned)
- 🤖 **AI Mode** - Dynamic AI-generated responses (admin-controlled)
- 🌐 **Web Dashboard** - Beautiful React UI to manage reminders
- 📊 **Statistics** - Track learning progress and streaks
- 📅 **Calendar View** - Visualize upcoming reminders

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18.0.0
- MongoDB Atlas account (free tier)
- Discord Bot Token

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Bot
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your credentials:
   - `DISCORD_TOKEN` - Your Discord bot token
   - `MONGODB_URI` - Your MongoDB connection string
   - `ADMIN_PASSWORD` - Password for web UI admin access

4. **Create Discord Bot**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the token to `.env`
   - Enable "Message Content Intent" under Privileged Gateway Intents

5. **Register slash commands**
   ```bash
   node discord-bot/deploy-commands.js
   ```

6. **Start the bot**
   ```bash
   npm start
   ```

---

## 📖 Commands

| Command | Description | Example |
|---------|-------------|---------|
| `/upload <caption>` | Upload an image to learn (defaults to daily) | `/upload Ions` + attach image |
| `/list` | View your learning ledger | `/list` |
| `/view <item>` | See image for a specific item | `/view Ions` |
| `/move <item> <frequency>` | Change reminder frequency | `/move Ions weekly` |
| `/rename <old> <new>` | Rename an item | `/rename Ions "Ion Basics"` |
| `/archive <item>` | Mark item as mast ered | `/archive Chemistry` |
| `/unarchive <item>` | Restore from archive | `/unarchive Physics` |
| `/view-archive` | See all mastered items | `/view-archive` |
| `/delete <item>` | Permanently remove item | `/delete OldNotes` |
| `/settings` | Change your honorific | `/settings honorific Goshujin-sama` |
| `/stats` | View your progress | `/stats` |
| `/help` | Get help | `/help` |

### Reminder Frequencies
- `daily` - Every day
- `every2days` - Every 2 days
- `every3days` - Every 3 days
- `weekly` - Every 7 days
- `biweekly` - Every 14 days
- `monthly` - Every 30 days

---

## 🎭 Maid Personality

**Seraphina Lumière** ("Light-Bringer" in French) is your devoted maid who:
- Addresses you by your chosen honorific (Master, Goshujin-sama, My Lord/Lady, or custom)
- Uses polite, formal, and elegant language
- Encourages your learning journey
- Responds with maid-like phrases ending in "~"

### Honorific Options
- **Master** - Classic, straightforward
- **Goshujin-sama** (御主人様) - Japanese formal master
- **My Lord/Lady** - Royal, noble
- **Custom** - Define your own!

You can change your honorific anytime with `/settings honorific <choice>`.

---

##📁 Project Structure

```
Bot/
├── discord-bot/          # Discord bot core
│   ├── commands/         # Slash commands
│   ├── models/           # MongoDB models
│   ├── utils/            # Utility functions
│   ├── config.js         # Configuration
│   └── index.js          # Main bot file
├── web-api/              # Express REST API (Phase 2)
├── web-ui/               # React web dashboard (Phase 2)
├── package.json
└── .env
```

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `DISCORD_TOKEN` | Discord bot token | Yes | - |
| `DISCORD_CLIENT_ID` | Discord application ID | Yes | - |
| `MONGODB_URI` | MongoDB connection string | Yes | - |
| `ADMIN_PASSWORD` | Admin password for web UI | No | - |
| `MAID_NAME` | Global maid name | No | Seraphina Lumière |
| `TIMEZONE` | Reminder timezone | No | Asia/Kolkata |

### Admin Settings (Web UI Only - Phase 2)
- **Maid Name** - Change the global bot character name
- **AI Mode** - Enable/disable AI-generated responses
- **AI Provider** - Choose AI service (Gemini/OpenAI/Claude)

---

## 🤖 AI Mode (Phase 2)

When enabled by an administrator, AI Mode transforms Seraphina's responses:

**Hardcoded Mode:**
> "As you wish, Master~ I shall remind you of 'Ions' daily. Next reminder: Mon, 10 Feb"

**AI Mode:**
> "Ah, Ions! A fascinating topic, Master~ Seraphina shall ensure you master this daily until it becomes second nature. Your next lesson awaits on Monday, 10th February. I have full confidence in your brilliant mind! ✨"

**Cost Estimate:** ~$0-4/month using Google Gemini API

---

## 🌐 Deployment

### Free Hosting Options

**Discord Bot + API:**
- [Render](https://render.com) - Free tier with 750 hours/month
- Prevent sleep with [cron-job.org](https://cron-job.org) or [UptimeRobot](https://uptimerobot.com)

**Database:**
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) - Free tier with 512MB storage

**Web UI (Phase 2):**
- [Vercel](https://vercel.com) - Free tier with unlimited bandwidth
- [Netlify](https://www.netlify.com) - Alternative free hosting

---

##🛠️ Development

### Run in Development Mode
```bash
npm run dev
```

### Run API Server (Phase 2)
```bash
npm run api
```

### Project Scripts
- `npm start` - Start the bot
- `npm run dev` - Start with nodemon (auto-restart)
- `npm run api` - Start API server

---

## 📝 License

MIT License - Feel free to use and modify!

---

## 🙏 Acknowledgments

- Built with [Discord.js](https://discord.js.org/)
- Database powered by [MongoDB](https://www.mongodb.com/)
- Inspired by the need for better learning tools

---

## 💖 Support

If you enjoy using Seraphina Lumière, consider:
- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting features
- 🔧 Contributing code

---

<div align="center">

**✨ May Seraphina Lumière illuminate your path to knowledge! ✨**

*Made with 💜 by a devoted developer*

</div>
