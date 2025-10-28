'use client';

import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AnimatedBackground from '@/components/AnimatedBackground';
import { Music2 } from 'lucide-react';

export default function LoginPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-spotify-gray">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <AnimatedBackground />

      <div className="relative z-10 max-w-md w-full">
        <div className="bg-spotify-darkgray rounded-2xl shadow-2xl p-8 md:p-12 border border-spotify-lightgray/20">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <div className="bg-spotify-green/10 p-4 rounded-full">
              <Music2 className="w-12 h-12 text-spotify-green" />
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl font-bold text-center mb-2 bg-gradient-to-r from-spotify-green to-green-400 bg-clip-text text-transparent">
            Spolitics
          </h1>

          {/* Tagline */}
          <p className="text-center text-spotify-gray mb-8 text-lg">
            Discover your music DNA
          </p>

          {/* Features */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-sm text-spotify-gray">
              <div className="w-1.5 h-1.5 rounded-full bg-spotify-green"></div>
              <span>Analyze your top tracks and artists</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-spotify-gray">
              <div className="w-1.5 h-1.5 rounded-full bg-spotify-green"></div>
              <span>Visualize your listening patterns</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-spotify-gray">
              <div className="w-1.5 h-1.5 rounded-full bg-spotify-green"></div>
              <span>Discover hidden insights about your music taste</span>
            </div>
          </div>

          {/* Login Button */}
          <button
            onClick={() => signIn('spotify', { callbackUrl: '/dashboard' })}
            className="w-full bg-spotify-green hover:bg-spotify-green/90 text-white font-semibold py-4 px-6 rounded-full transition-all duration-200 hover:scale-105 hover:shadow-lg hover:shadow-spotify-green/20 flex items-center justify-center gap-2"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
            </svg>
            Connect with Spotify
          </button>

          {/* Privacy note */}
          <p className="text-center text-xs text-spotify-gray/60 mt-6">
            We only read your listening data. We never modify your playlists or post on your behalf.
          </p>
        </div>
      </div>
    </div>
  );
}
