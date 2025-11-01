'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Video, Play, Clock, CheckCircle, XCircle, Youtube, Facebook, Instagram, Plus, LogOut, CreditCard } from 'lucide-react';
import { toast } from 'sonner';
import type { User, ConnectedAccount, Stream } from '@/lib/supabase';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, accountsRes, streamsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/accounts'),
        fetch('/api/streams'),
      ]);

      if (!userRes.ok) {
        router.push('/auth');
        return;
      }

      const userData = await userRes.json();
      const accountsData = await accountsRes.json();
      const streamsData = await streamsRes.json();

      setUser(userData.user);
      setAccounts(accountsData.accounts || []);
      setStreams(streamsData.streams || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await fetch('/api/auth/signout', { method: 'POST' });
    router.push('/auth');
  };

  const handleSubscribe = async () => {
    try {
      const response = await fetch('/api/paystack/init-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: 'monthly' }),
      });

      const data = await response.json();

      if (data.authorization_url) {
        window.location.href = data.authorization_url;
      }
    } catch (error) {
      toast.error('Failed to initialize payment');
    }
  };

  const platformIcons = {
    youtube: Youtube,
    facebook: Facebook,
    instagram: Instagram,
    tiktok: Video,
  };

  const statusColors = {
    scheduled: 'bg-slate-200 text-slate-700',
    starting: 'bg-blue-200 text-blue-700',
    live: 'bg-green-200 text-green-700',
    ended: 'bg-gray-200 text-gray-700',
    failed: 'bg-red-200 text-red-700',
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const trialsRemaining = Math.max(0, 3 - (user?.trial_streams_count || 0));
  const needsSubscription = trialsRemaining === 0;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 rounded-xl p-2">
                <Video className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">StreamLive</h1>
                <p className="text-sm text-slate-600">Welcome, {user?.name || user?.email}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button onClick={() => router.push('/go-live')} size="lg">
                <Play className="mr-2 h-4 w-4" />
                Go Live
              </Button>
              <Button variant="outline" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Trial Streams</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{trialsRemaining} / 3</div>
              <p className="text-sm text-slate-600 mt-1">remaining</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Total Streams</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{streams.length}</div>
              <p className="text-sm text-slate-600 mt-1">all time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">Connected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{accounts.length}</div>
              <p className="text-sm text-slate-600 mt-1">platforms</p>
            </CardContent>
          </Card>
        </div>

        {needsSubscription && (
          <Card className="mb-8 border-blue-200 bg-blue-50">
            <CardHeader>
              <CardTitle>Upgrade to Continue Streaming</CardTitle>
              <CardDescription>
                Your free trial has ended. Subscribe for ₦10,000/month to continue streaming.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleSubscribe} size="lg">
                <CreditCard className="mr-2 h-4 w-4" />
                Subscribe Now
              </Button>
            </CardContent>
          </Card>
        )}

        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Connected Platforms</CardTitle>
                <CardDescription>Manage your social media connections</CardDescription>
              </div>
              <Button variant="outline" onClick={() => toast.info('Platform connection coming soon')}>
                <Plus className="mr-2 h-4 w-4" />
                Connect Platform
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {accounts.length === 0 ? (
              <div className="text-center py-8 text-slate-600">
                <p>No platforms connected yet</p>
                <p className="text-sm mt-2">Connect your social media accounts to start streaming</p>
              </div>
            ) : (
              <div className="space-y-4">
                {accounts.map((account) => {
                  const Icon = platformIcons[account.provider as keyof typeof platformIcons] || Video;
                  return (
                    <div key={account.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Icon className="h-6 w-6 text-slate-700" />
                        <div>
                          <p className="font-medium capitalize">{account.provider}</p>
                          <p className="text-sm text-slate-600">Connected {new Date(account.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-green-100 text-green-700 border-green-200">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Active
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Streams</CardTitle>
            <CardDescription>Your streaming history</CardDescription>
          </CardHeader>
          <CardContent>
            {streams.length === 0 ? (
              <div className="text-center py-8 text-slate-600">
                <p>No streams yet</p>
                <p className="text-sm mt-2">Click "Go Live" to start your first stream</p>
              </div>
            ) : (
              <div className="space-y-4">
                {streams.slice(0, 5).map((stream) => (
                  <div key={stream.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-slate-900">{stream.title}</h4>
                        {stream.description && (
                          <p className="text-sm text-slate-600 mt-1">{stream.description}</p>
                        )}
                        <div className="flex items-center space-x-4 mt-2 text-sm text-slate-600">
                          <span className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            {new Date(stream.created_at).toLocaleDateString()}
                          </span>
                          <span>{stream.platforms.length} platforms</span>
                        </div>
                      </div>
                      <Badge className={statusColors[stream.status]}>{stream.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
