import { supabase } from './supabase';
import bcrypt from 'bcryptjs';
import type { User } from './supabase';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, expiresInDays: number = 30): Promise<string> {
  const sessionToken = crypto.randomUUID();
  const expires = new Date();
  expires.setDate(expires.getDate() + expiresInDays);

  await supabase.from('sessions').insert({
    user_id: userId,
    session_token: sessionToken,
    expires: expires.toISOString(),
  });

  return sessionToken;
}

export async function getSessionUser(sessionToken: string): Promise<User | null> {
  const { data: session } = await supabase
    .from('sessions')
    .select('*, users(*)')
    .eq('session_token', sessionToken)
    .gt('expires', new Date().toISOString())
    .maybeSingle();

  if (!session) return null;
  return session.users as User;
}

export async function deleteSession(sessionToken: string): Promise<void> {
  await supabase.from('sessions').delete().eq('session_token', sessionToken);
}

export async function getUserById(userId: string): Promise<User | null> {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  return data;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const { data } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .maybeSingle();

  return data;
}
