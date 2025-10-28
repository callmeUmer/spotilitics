'use client';

import { useSession } from 'next-auth/react';
import CurrentlyPlaying from '@/components/CurrentlyPlaying';
import LoadingState from '@/components/LoadingState';

export default function CurrentlyPlayingPage() {
  const { data: session } = useSession();

  if (!session?.accessToken) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Currently Playing</h1>
          <p className="text-spotify-gray">
            See what you're listening to right now
          </p>
        </div>

        {/* Currently Playing Widget - Large */}
        <CurrentlyPlaying accessToken={session.accessToken} />

        {/* Info Card */}
        <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
          <h2 className="text-lg font-semibold mb-2">About Currently Playing</h2>
          <p className="text-sm text-spotify-gray mb-4">
            This view shows what you're currently listening to on Spotify in real-time.
            The information updates every 5 seconds automatically.
          </p>
          <ul className="space-y-2 text-sm text-spotify-gray">
            <li className="flex items-start gap-2">
              <span className="text-spotify-green">•</span>
              <span>Track progress bar shows real-time playback position</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-spotify-green">•</span>
              <span>Green indicator shows when music is actively playing</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-spotify-green">•</span>
              <span>Make sure you have an active Spotify session to see your current track</span>
            </li>
          </ul>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <a
            href="/dashboard/tracks"
            className="bg-gradient-to-br from-spotify-green/20 to-transparent border border-spotify-green/30 rounded-xl p-6 hover:scale-105 transition-transform duration-200"
          >
            <h3 className="text-lg font-semibold mb-2">View Top Tracks</h3>
            <p className="text-sm text-spotify-gray">
              Discover your most played tracks across different time periods
            </p>
          </a>

          <a
            href="/dashboard/history"
            className="bg-gradient-to-br from-purple-500/20 to-transparent border border-purple-500/30 rounded-xl p-6 hover:scale-105 transition-transform duration-200"
          >
            <h3 className="text-lg font-semibold mb-2">Listening History</h3>
            <p className="text-sm text-spotify-gray">
              See your recently played tracks and activity patterns
            </p>
          </a>
        </div>
      </div>
    </div>
  );
}
