import { supabase } from '../config/supabase.js';
import { User } from '../types/database.js';

export async function getUserByEmail(email: string): Promise<User | null> {
  const normalizedEmail = email.toLowerCase().trim();
  
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .ilike('email', normalizedEmail)
    .single();

  if (error) {
    console.error('Error fetching user by email:', error);
    // If single() fails, try without single() to see if multiple or none
    const { data: allData, error: allError } = await supabase
      .from('users')
      .select('*')
      .ilike('email', normalizedEmail);
    
    if (allError || !allData || allData.length === 0) {
      console.error('No user found with email:', normalizedEmail);
      return null;
    }
    
    // Return first match if multiple found
    return allData[0] as User;
  }

  if (!data) {
    console.error('No data returned for email:', normalizedEmail);
    return null;
  }

  return data as User;
}

export async function checkEmailExists(email: string): Promise<User | null> {
  const user = await getUserByEmail(email);
  
  if (!user) {
    return null;
  }

  // Check if already joined
  if (user.joined) {
    return null;
  }

  return user;
}

export async function verifyUser(email: string, wallet: string): Promise<User | null> {
  const user = await getUserByEmail(email);
  
  if (!user) {
    return null;
  }

  // Check if already joined
  if (user.joined) {
    return null;
  }

  // Verify wallet address matches (case-insensitive)
  if (user.wallet.toLowerCase().trim() !== wallet.toLowerCase().trim()) {
    return null;
  }

  return user;
}

export async function markUserAsJoined(email: string): Promise<boolean> {
  const { error } = await supabase
    .from('users')
    .update({ joined: true })
    .eq('email', email.toLowerCase().trim());

  return !error;
}

