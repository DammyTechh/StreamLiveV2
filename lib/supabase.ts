import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type User = {
  id: string;
  email: string | null;
  name: string | null;
  image: string | null;
  password_hash: string | null;
  trial_streams_count: number;
  created_at: string;
  updated_at: string;
};

export type ConnectedAccount = {
  id: string;
  user_id: string;
  provider: string;
  provider_id: string;
  access_token: string;
  refresh_token: string | null;
  token_expires: string | null;
  meta: Record<string, any>;
  created_at: string;
};

export type Stream = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  platforms: Array<{
    provider: string;
    rtmp: string;
    liveId: string;
  }>;
  started_at: string | null;
  ended_at: string | null;
  status: 'scheduled' | 'starting' | 'live' | 'ended' | 'failed';
  created_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  plan: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing';
  paystack_ref: string | null;
  current_period_start: string | null;
  current_period_end: string | null;
  created_at: string;
  updated_at: string;
};

export type Session = {
  id: string;
  user_id: string;
  session_token: string;
  expires: string;
  created_at: string;
};
