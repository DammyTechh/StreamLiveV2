'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Video,
  ArrowLeft,
  Play,
  Square,
  Camera,
  Mic,
  Youtube,
  Facebook,
  Instagram,
  Loader2,
  Signal,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { NetworkQualityMonitor, getQualityLabel, getQualityColor } from '@/lib/webrtc-quality';
import type { User, ConnectedAccount } from '@/lib/supabase';
import type { NetworkQuality } from '@/lib/webrtc-quality';

export default function GoLivePage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [streamTitle, setStreamTitle] = useState('');
  const [streamDescription, setStreamDescription] = useState('');
  const [networkQuality, setNetworkQuality] = useState<NetworkQuality>('excellent');
  const [qualityMonitor, setQualityMonitor] = useState<NetworkQualityMonitor | null>(null);

  useEffect(() => {
    fetchData();
    return () => {
      stopPreview();
    };
  }, []);

  const fetchData = async () => {
    try {
      const [userRes, accountsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/accounts'),
      ]);

      if (!userRes.ok) {
        router.push('/auth');
        return;
      }

      const userData = await userRes.json();
      const accountsData = await accountsRes.json();

      setUser(userData.user);
      setAccounts(accountsData.accounts || []);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const startPreview = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 }
        },
        audio: true
      });

      setLocalStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsPreviewing(true);
      toast.success('Camera preview started');
    } catch (error) {
      toast.error('Failed to access camera/microphone');
      console.error('Media access error:', error);
    }
  };

  const stopPreview = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsPreviewing(false);
  };

  const handleGoLive = async () => {
    if (!streamTitle.trim()) {
      toast.error('Please enter a stream title');
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast.error('Please select at least one platform');
      return;
    }

    if (selectedPlatforms.length > 2 && (user?.trial_streams_count || 0) < 3) {
      toast.error('Free trial allows streaming to maximum 2 platforms');
      return;
    }

    setIsLoading(true);

    try {
      const platformsData = selectedPlatforms.map(provider => ({ provider }));

      const response = await fetch('/api/streams/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: streamTitle,
          description: streamDescription,
          platforms: platformsData,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.requiresPayment) {
          toast.error(data.message);
          setTimeout(() => {
            window.location.href = data.checkoutUrl;
          }, 2000);
          return;
        }
        toast.error(data.error || 'Failed to start stream');
        return;
      }

      setIsStreaming(true);
      toast.success('Stream started successfully!');

      toast.info('Note: Full WebRTC streaming requires signaling server setup');

    } catch (error) {
      toast.error('An error occurred');
      console.error('Stream start error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEndStream = () => {
    stopPreview();
    setIsStreaming(false);
    toast.success('Stream ended');
    router.push('/dashboard');
  };

  const togglePlatform = (provider: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(provider)
        ? prev.filter(p => p !== provider)
        : [...prev, provider]
    );
  };

  const platformIcons = {
    youtube: Youtube,
    facebook: Facebook,
    instagram: Instagram,
    tiktok: Video,
  };

  if (isLoading && !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
            {isStreaming && (
              <Badge className="bg-red-600 text-white animate-pulse">
                <div className="h-2 w-2 bg-white rounded-full mr-2"></div>
                LIVE
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Camera Preview</CardTitle>
                <CardDescription>Preview your stream before going live</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative bg-slate-900 rounded-lg overflow-hidden aspect-video">
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {!isPreviewing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Camera className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                        <p className="text-slate-400">Camera preview disabled</p>
                      </div>
                    </div>
                  )}
                  {isPreviewing && (
                    <div className="absolute top-4 right-4 flex items-center space-x-2">
                      <Badge className={`${getQualityColor(networkQuality)} bg-black/50 backdrop-blur`}>
                        <Signal className="mr-1 h-3 w-3" />
                        {getQualityLabel(networkQuality)}
                      </Badge>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-3 mt-4">
                  {!isPreviewing ? (
                    <Button onClick={startPreview} variant="outline">
                      <Camera className="mr-2 h-4 w-4" />
                      Start Preview
                    </Button>
                  ) : (
                    <Button onClick={stopPreview} variant="outline">
                      <Camera className="mr-2 h-4 w-4" />
                      Stop Preview
                    </Button>
                  )}
                  <Button variant="outline" disabled>
                    <Mic className="mr-2 h-4 w-4" />
                    Microphone Active
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stream Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Stream Title *</Label>
                  <Input
                    id="title"
                    placeholder="Enter your stream title"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    disabled={isStreaming}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Tell viewers what your stream is about"
                    value={streamDescription}
                    onChange={(e) => setStreamDescription(e.target.value)}
                    disabled={isStreaming}
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Select Platforms</CardTitle>
                <CardDescription>
                  {(user?.trial_streams_count || 0) < 3
                    ? `Free trial: Stream to up to 2 platforms`
                    : 'Stream to all connected platforms'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {accounts.length === 0 ? (
                  <div className="text-center py-6 text-slate-600">
                    <AlertCircle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm">No platforms connected</p>
                    <Button
                      variant="link"
                      onClick={() => router.push('/dashboard')}
                      className="mt-2"
                    >
                      Connect platforms
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {accounts.map((account) => {
                      const Icon = platformIcons[account.provider as keyof typeof platformIcons] || Video;
                      const isSelected = selectedPlatforms.includes(account.provider);
                      const isDisabled = isStreaming;

                      return (
                        <div
                          key={account.id}
                          className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-slate-200 hover:border-slate-300'
                          } ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                          onClick={() => !isDisabled && togglePlatform(account.provider)}
                        >
                          <Checkbox
                            checked={isSelected}
                            disabled={isDisabled}
                            onCheckedChange={() => !isDisabled && togglePlatform(account.provider)}
                          />
                          <Icon className="h-5 w-5 text-slate-700" />
                          <span className="font-medium capitalize flex-1">{account.provider}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Stream Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {!isStreaming ? (
                  <Button
                    onClick={handleGoLive}
                    size="lg"
                    className="w-full"
                    disabled={isLoading || !isPreviewing || selectedPlatforms.length === 0}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Starting...
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Go Live
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleEndStream}
                    size="lg"
                    variant="destructive"
                    className="w-full"
                  >
                    <Square className="mr-2 h-4 w-4" />
                    End Stream
                  </Button>
                )}
                <Separator />
                <div className="text-sm text-slate-600 space-y-1">
                  <p className="flex items-center">
                    <span className="font-medium mr-2">Trial streams:</span>
                    {Math.max(0, 3 - (user?.trial_streams_count || 0))} / 3 remaining
                  </p>
                  <p className="flex items-center">
                    <span className="font-medium mr-2">Selected:</span>
                    {selectedPlatforms.length} platforms
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
