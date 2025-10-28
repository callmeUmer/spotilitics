'use client';

import Image from 'next/image';
import { ExternalLink, Play } from 'lucide-react';
import { SpotifyTrack } from '@/types/spotify';
import { formatDuration } from '@/lib/spotify';

interface TrackCardProps {
  track: SpotifyTrack;
  rank?: number;
  audioFeatures?: {
    energy: number;
    danceability: number;
    valence: number;
  };
  onPlay?: () => void;
}

export default function TrackCard({ track, rank, audioFeatures, onPlay }: TrackCardProps) {
  const handlePlayClick = () => {
    // Spotify URI (opens desktop app if installed)
    const spotifyUri = track.uri; // e.g., spotify:track:xxxxx

    // Try to open in desktop app
    window.location.href = spotifyUri;

    // Fallback to web player if desktop app doesn't respond
    // Most browsers will ignore the location change if the protocol isn't handled
    setTimeout(() => {
      // Only open web player if still on the same page (desktop app didn't open)
      if (document.hasFocus()) {
        window.open(track.external_urls.spotify, '_blank', 'noopener,noreferrer');
      }
    }, 1000);
  };
  return (
    <div className="group relative bg-spotify-darkgray rounded-lg border border-spotify-lightgray/20 p-4 hover:bg-spotify-lightgray/30 transition-all duration-200">
      <div className="flex items-center gap-4">
        {/* Rank */}
        {rank !== undefined && (
          <div className="w-8 text-center">
            <span className="text-2xl font-bold text-spotify-gray group-hover:text-spotify-green transition-colors">
              {rank}
            </span>
          </div>
        )}

        {/* Album Art */}
        <div className="relative w-16 h-16 flex-shrink-0 rounded overflow-hidden">
          <Image
            src={track.album.images[0]?.url || '/placeholder.png'}
            alt={track.album.name}
            fill
            className="object-cover"
          />
          {/* Play Overlay */}
          <button
            onClick={handlePlayClick}
            className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            title="Play in Spotify"
          >
            <Play className="w-6 h-6 text-spotify-white fill-spotify-white" />
          </button>
        </div>

        {/* Track Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-spotify-white truncate group-hover:text-spotify-green transition-colors">
            {track.name}
          </h3>
          <p className="text-sm text-spotify-gray truncate">
            {track.artists.map((artist) => artist.name).join(', ')}
          </p>
        </div>

        {/* Audio Features */}
        {audioFeatures && (
          <div className="hidden md:flex gap-2">
            <div className="flex flex-col items-center gap-1">
              <div className="h-12 w-2 bg-spotify-lightgray rounded-full overflow-hidden">
                <div
                  className="bg-spotify-green rounded-full transition-all duration-300"
                  style={{ height: `${audioFeatures.energy * 100}%`, marginTop: 'auto' }}
                />
              </div>
              <span className="text-[10px] text-spotify-gray">Energy</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="h-12 w-2 bg-spotify-lightgray rounded-full overflow-hidden">
                <div
                  className="bg-purple-500 rounded-full transition-all duration-300"
                  style={{ height: `${audioFeatures.danceability * 100}%`, marginTop: 'auto' }}
                />
              </div>
              <span className="text-[10px] text-spotify-gray">Dance</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="h-12 w-2 bg-spotify-lightgray rounded-full overflow-hidden">
                <div
                  className="bg-pink-500 rounded-full transition-all duration-300"
                  style={{ height: `${audioFeatures.valence * 100}%`, marginTop: 'auto' }}
                />
              </div>
              <span className="text-[10px] text-spotify-gray">Mood</span>
            </div>
          </div>
        )}

        {/* Duration & Actions */}
        <div className="flex items-center gap-3">
          <span className="text-sm text-spotify-gray">
            {formatDuration(track.duration_ms)}
          </span>

          <button
            onClick={handlePlayClick}
            className="p-2 rounded-full bg-spotify-green/10 hover:bg-spotify-green hover:scale-110 transition-all duration-200 opacity-0 group-hover:opacity-100"
            title="Play in Spotify"
          >
            <Play className="w-4 h-4 text-spotify-green hover:text-white fill-spotify-green hover:fill-white transition-colors" />
          </button>

          <a
            href={track.external_urls.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-full hover:bg-spotify-lightgray transition-colors opacity-0 group-hover:opacity-100"
            title="Open in Spotify"
          >
            <ExternalLink className="w-4 h-4 text-spotify-gray hover:text-spotify-white" />
          </a>
        </div>
      </div>
    </div>
  );
}
