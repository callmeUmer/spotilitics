'use client';

import Image from 'next/image';
import { ExternalLink, Users } from 'lucide-react';
import { SpotifyArtist } from '@/types/spotify';

interface ArtistCardProps {
  artist: SpotifyArtist;
  rank?: number;
}

export default function ArtistCard({ artist, rank }: ArtistCardProps) {
  const topGenre = artist.genres?.[0];
  const followerCount = artist.followers?.total
    ? artist.followers.total >= 1000000
      ? `${(artist.followers.total / 1000000).toFixed(1)}M`
      : `${(artist.followers.total / 1000).toFixed(0)}K`
    : 'N/A';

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

        {/* Artist Image */}
        <div className="relative w-16 h-16 flex-shrink-0 rounded-full overflow-hidden ring-2 ring-spotify-lightgray/20 group-hover:ring-spotify-green/50 transition-all">
          {artist.images && artist.images[0] ? (
            <Image
              src={artist.images[0].url}
              alt={artist.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full bg-spotify-lightgray flex items-center justify-center">
              <Users className="w-8 h-8 text-spotify-gray" />
            </div>
          )}
        </div>

        {/* Artist Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-spotify-white truncate group-hover:text-spotify-green transition-colors">
            {artist.name}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            {topGenre && (
              <span className="text-xs px-2 py-1 bg-spotify-lightgray rounded-full text-spotify-gray">
                {topGenre}
              </span>
            )}
          </div>
        </div>

        {/* Follower Count */}
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-spotify-lightgray/50 rounded-lg">
          <Users className="w-4 h-4 text-spotify-gray" />
          <span className="text-sm font-semibold text-spotify-white">
            {followerCount}
          </span>
        </div>

        {/* External Link */}
        <a
          href={artist.external_urls.spotify}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-full hover:bg-spotify-lightgray transition-colors opacity-0 group-hover:opacity-100"
        >
          <ExternalLink className="w-4 h-4 text-spotify-gray hover:text-spotify-white" />
        </a>
      </div>
    </div>
  );
}
