import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getSessionUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const cookieStore = cookies();
    const sessionToken = cookieStore.get('session_token')?.value;

    if (!sessionToken) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const user = await getSessionUser(sessionToken);

    if (!user) {
      return NextResponse.json(
        { error: 'Session expired' },
        { status: 401 }
      );
    }

    const { title, description, platforms } = await request.json();

    if (!title || !platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: 'Title and platforms are required' },
        { status: 400 }
      );
    }

    const { data: connectedAccounts } = await supabase
      .from('connected_accounts')
      .select('*')
      .eq('user_id', user.id);

    for (const platform of platforms) {
      const account = connectedAccounts?.find(
        (acc) => acc.provider === platform.provider
      );

      if (!account) {
        return NextResponse.json(
          { error: `${platform.provider} is not connected` },
          { status: 400 }
        );
      }

      if (platform.provider === 'tiktok') {
        const followerCount = account.meta?.follower_count || 0;
        if (followerCount < 1000) {
          return NextResponse.json(
            { error: 'TikTok requires at least 1000 followers to go live' },
            { status: 403 }
          );
        }
      }
    }

    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (!subscription) {
      if (user.trial_streams_count >= 3) {
        const checkoutUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/subscribe?reason=trial_expired`;
        return NextResponse.json(
          {
            requiresPayment: true,
            checkoutUrl,
            message: 'Your free trial has expired. Please subscribe to continue streaming.',
          },
          { status: 402 }
        );
      }
    }

    const platformConfigs = platforms.map((p: any) => ({
      provider: p.provider,
      rtmp: `rtmp://relay.streamlive.example.com/live/${crypto.randomUUID()}`,
      liveId: crypto.randomUUID(),
    }));

    const { data: stream, error } = await supabase
      .from('streams')
      .insert({
        user_id: user.id,
        title,
        description: description || null,
        platforms: platformConfigs,
        status: 'starting',
      })
      .select()
      .single();

    if (error) {
      console.error('Failed to create stream:', error);
      return NextResponse.json(
        { error: 'Failed to create stream' },
        { status: 500 }
      );
    }

    if (!subscription) {
      await supabase
        .from('users')
        .update({ trial_streams_count: user.trial_streams_count + 1 })
        .eq('id', user.id);
    }

    return NextResponse.json({
      streamId: stream.id,
      rtmpUrls: platformConfigs,
      status: 'starting',
    });
  } catch (error) {
    console.error('Stream start error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
