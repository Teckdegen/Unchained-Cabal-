# Telegram Bot - Private Group Access

A Telegram bot that verifies users via email and wallet address before granting access to a private group.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Fill in your environment variables:
- `BOT_TOKEN`: Your Telegram bot token from @BotFather
- `GROUP_ID`: Your Telegram group ID (numeric)
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_KEY`: Your Supabase anon key

## Supabase Table Structure

Make sure you have a `users` table with the following columns:
- `email` (text) - User's email address
- `wallet` (text) - User's wallet address
- `joined` (boolean) - Whether the user has already joined (default: false)

## Running the Bot

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm run build
npm start
```

## How It Works

1. User sends `/start` command
2. Bot asks for registered email
3. Bot verifies email exists in Supabase and `joined` is false
4. Bot asks for wallet address
5. Bot verifies wallet matches the email in Supabase
6. Bot generates a one-time invite link
7. Bot sets `joined` to true in Supabase
8. Bot sends the invite link to the user
