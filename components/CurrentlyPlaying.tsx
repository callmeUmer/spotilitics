'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Music, Pause } from 'lucide-react';
import { CurrentlyPlaying as CurrentlyPlayingType } from '@/types/spotify';
import { formatDuration } from '@/lib/spotify';

interface CurrentlyPlayingProps {
  accessToken: string;
}

export default function CurrentlyPlaying({ accessToken }: CurrentlyPlayingProps) {
  const [currentTrack, setCurrentTrack] = useState<CurrentlyPlayingType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentlyPlaying = async () => {
      try {
        const response = await fetch('https://api.spotify.com/v1/me/player/currently-playing', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (response.status === 204 || !response.ok) {
          setCurrentTrack(null);
        } else {
          const data = await response.json();
          setCurrentTrack(data);
        }
      } catch (error) {
        console.error('Error fetching currently playing:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCurrentlyPlaying();
    const interval = setInterval(fetchCurrentlyPlaying, 5000);

    return () => clearInterval(interval);
  }, [accessToken]);

  if (loading) {
    return (
      <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
        <div className="skeleton h-6 w-48 rounded mb-4" />
        <div className="flex gap-4">
          <div className="skeleton w-24 h-24 rounded" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-3/4 rounded" />
            <div className="skeleton h-3 w-1/2 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!currentTrack || !currentTrack.item) {
    return (
      <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-spotify-lightgray/30 p-2 rounded-full">
            <Music className="w-5 h-5 text-spotify-gray" />
          </div>
          <h2 className="text-lg font-semibold text-spotify-gray">Nothing Playing</h2>
        </div>
        <p className="text-sm text-spotify-gray">
          Start playing something on Spotify to see it here
        </p>
      </div>
    );
  }

  const track = currentTrack.item;
  const progress = currentTrack.progress_ms || 0;
  const progressPercent = (progress / track.duration_ms) * 100;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-spotify-darkgray to-spotify-lightgray/20 rounded-xl border border-spotify-green/30 p-6 animate-pulse-slow">
      {/* Pulsing indicator */}
      {currentTrack.is_playing && (
        <div className="absolute top-4 right-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-spotify-green/20 rounded-full">
            <div className="w-2 h-2 bg-spotify-green rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-spotify-green">Now Playing</span>
          </div>
        </div>
      )}

      <div className="flex gap-6 items-start">
        {/* Album Art */}
        <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 shadow-xl">
          <Image
            src={track.album.images[0]?.url || '/placeholder.png'}
            alt={track.album.name}
            fill
            className="object-cover"
          />
        </div>

        {/* Track Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-spotify-white mb-1 truncate">
            {track.name}
          </h3>
          <p className="text-spotify-gray mb-4 truncate">
            {track.artists.map((artist) => artist.name).join(', ')}
          </p>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="w-full h-1.5 bg-spotify-lightgray rounded-full overflow-hidden">
              <div
                className="h-full bg-spotify-green rounded-full transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-spotify-gray">
              <span>{formatDuration(progress)}</span>
              <span>{formatDuration(track.duration_ms)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
