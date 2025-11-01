'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Video, Play, Users, Zap, Shield, CheckCircle } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch('/api/auth/me');
      if (response.ok) {
        router.push('/dashboard');
      }
    } catch (error) {
      console.log('Not authenticated');
    }
  };

  const features = [
    {
      icon: Play,
      title: 'Multi-Platform Streaming',
      description: 'Stream simultaneously to YouTube, Facebook, Instagram, and TikTok',
    },
    {
      icon: Users,
      title: 'Unified Comments',
      description: 'View and respond to comments from all platforms in one place',
    },
    {
      icon: Zap,
      title: 'Smart Quality Adaptation',
      description: 'Automatic bitrate adjustment based on your network quality',
    },
    {
      icon: Shield,
      title: 'Secure & Reliable',
      description: 'Enterprise-grade security with 99.9% uptime guarantee',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 rounded-2xl p-2.5">
                <Video className="h-7 w-7 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">StreamLive</h1>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="ghost" onClick={() => router.push('/auth')}>
                Sign In
              </Button>
              <Button onClick={() => router.push('/auth')}>Get Started</Button>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-5xl font-bold text-slate-900 mb-6">
              Stream Everywhere,
              <br />
              <span className="text-blue-600">Manage in One Place</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-8">
              Reach your audience across multiple platforms with StreamLive.
              Professional multi-platform streaming made simple.
            </p>
            <div className="flex items-center justify-center space-x-4">
              <Button size="lg" onClick={() => router.push('/auth')} className="text-lg px-8 py-6">
                Start Free Trial
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Watch Demo
              </Button>
            </div>
            <p className="text-sm text-slate-600 mt-4">
              3 free streams • No credit card required
            </p>
          </div>
        </section>

        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature) => (
                <div key={feature.title} className="text-center">
                  <div className="bg-blue-100 rounded-2xl p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <feature.icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="bg-white rounded-3xl shadow-xl p-12 text-center">
              <h3 className="text-3xl font-bold text-slate-900 mb-4">
                Ready to Go Live?
              </h3>
              <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto">
                Join thousands of creators streaming to millions of viewers worldwide
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                  '3 Free Trial Streams',
                  'Stream to 2 Platforms',
                  'Unified Comment Feed',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-center justify-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-slate-700">{benefit}</span>
                  </div>
                ))}
              </div>
              <Button size="lg" onClick={() => router.push('/auth')} className="text-lg px-8 py-6">
                Get Started Free
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>© 2025 StreamLive. All rights reserved.</p>
          <p className="text-sm mt-2">
            Stream to YouTube, Facebook, Instagram, and TikTok
          </p>
        </div>
      </footer>
    </div>
  );
}
