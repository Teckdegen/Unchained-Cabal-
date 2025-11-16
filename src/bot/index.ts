import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import { getUserByEmail, verifyUser, markUserAsJoined } from '../services/userService.js';

dotenv.config();

const BOT_TOKEN = process.env.BOT_TOKEN;
const GROUP_ID = process.env.GROUP_ID;

if (!BOT_TOKEN || !GROUP_ID) {
  throw new Error('Missing BOT_TOKEN or GROUP_ID in environment variables');
}

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Store user states: chatId -> { step: 'email' | 'wallet', email?: string }
const userStates = new Map<number, { step: 'email' | 'wallet'; email?: string }>();

// Helper function to clear user state
function clearUserState(chatId: number) {
  userStates.delete(chatId);
}

// Handle /start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  clearUserState(chatId);

  await bot.sendMessage(
    chatId,
    '👋 Welcome to Unchained Labs Gate Keeper\n\nJoin the private group to get early CA for our token. Please provide your registered email address.'
  );
  
  userStates.set(chatId, { step: 'email' });
});

// Handle text messages
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // Ignore commands
  if (text?.startsWith('/')) {
    return;
  }

  const state = userStates.get(chatId);

  if (!state) {
    return;
  }

  if (state.step === 'email') {
    if (!text) {
      await bot.sendMessage(chatId, 'Please provide a valid email address.');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(text)) {
      await bot.sendMessage(chatId, '❌ Invalid email format. Please provide a valid email address.');
      return;
    }

    // Check if user exists
    const normalizedEmail = text.toLowerCase().trim();
    console.log('Searching for email:', normalizedEmail);
    const user = await getUserByEmail(text);
    
    if (!user) {
      console.log('User not found for email:', normalizedEmail);
      await bot.sendMessage(
        chatId,
        '❌ Couldn\'t find email. Could you provide your registered email address?'
      );
      // Keep state so user can try again with another email
      return;
    }
    
    console.log('User found:', user.email, 'Joined:', user.joined);

    // Check if already joined
    if (user.joined) {
      await bot.sendMessage(
        chatId,
        '❌ You have already joined. This email has already been used to generate an invite link.'
      );
      clearUserState(chatId);
      return;
    }

    // Update state to wallet step
    state.step = 'wallet';
    state.email = text;
    userStates.set(chatId, state);

    await bot.sendMessage(
      chatId,
      '✅ Email verified! Now please provide your registered wallet address.'
    );
  } else if (state.step === 'wallet') {
    if (!text || !state.email) {
      await bot.sendMessage(chatId, 'Please provide a valid wallet address.');
      return;
    }

    // Check if user exists and hasn't joined
    const user = await getUserByEmail(state.email);
    
    if (!user) {
      await bot.sendMessage(
        chatId,
        '❌ An error occurred. Please start over with /start'
      );
      clearUserState(chatId);
      return;
    }

    // Check if already joined
    if (user.joined) {
      await bot.sendMessage(
        chatId,
        '❌ You have already joined. This email has already been used to generate an invite link.'
      );
      clearUserState(chatId);
      return;
    }

    // Verify wallet address matches
    if (user.wallet.toLowerCase().trim() !== text.toLowerCase().trim()) {
      await bot.sendMessage(
        chatId,
        '❌ Wallet address does not match our records. Please check your wallet address and try again.'
      );
      // Keep state so user can try again with another wallet
      return;
    }

    // Generate one-time invite link with expiration
    try {
      console.log('Generating invite link for group:', GROUP_ID);
      // Set expiration to 20 seconds from now - makes it truly temporary
      const expireDate = Math.floor(Date.now() / 1000) + 20;
      const inviteLink = await bot.createChatInviteLink(parseInt(GROUP_ID), {
        member_limit: 1,
        creates_join_request: false,
        expire_date: expireDate,
      });

      console.log('Invite link generated:', inviteLink.invite_link);

      // Mark user as joined
      const success = await markUserAsJoined(state.email);

      if (!success) {
        console.error('Failed to mark user as joined:', state.email);
        await bot.sendMessage(
          chatId,
          '⚠️ An error occurred while updating your status. Please contact support.'
        );
        clearUserState(chatId);
        return;
      }

      console.log('User marked as joined:', state.email);

      await bot.sendMessage(
        chatId,
        `🎉 Success! Here's your one-time invite link to join the private group:\n\n${inviteLink.invite_link}\n\n⚠️ This link expires in 20 seconds and can only be used once.`
      );

      clearUserState(chatId);
    } catch (error: any) {
      console.error('Error creating invite link:', error);
      console.error('Error details:', {
        message: error?.message,
        code: error?.code,
        response: error?.response
      });
      await bot.sendMessage(
        chatId,
        `❌ An error occurred while generating your invite link: ${error?.message || 'Unknown error'}. Please try again later or contact support.`
      );
      clearUserState(chatId);
    }
  }
});

// Handle errors
bot.on('polling_error', (error) => {
  console.error('Polling error:', error);
});

console.log('🤖 Telegram bot is running...');

