'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import CurrentlyPlaying from '@/components/CurrentlyPlaying';
import TrackCard from '@/components/TrackCard';
import LoadingState from '@/components/LoadingState';
import { Music, Mic2, Headphones, TrendingUp } from 'lucide-react';
import { SpotifyTrack, SpotifyArtist } from '@/types/spotify';
import { getTopGenres } from '@/lib/spotify';
import Image from 'next/image';

export default function DashboardPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [topTracks, setTopTracks] = useState<SpotifyTrack[]>([]);
  const [topArtists, setTopArtists] = useState<SpotifyArtist[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) return;

      try {
        const [tracksRes, artistsRes] = await Promise.all([
          fetch('https://api.spotify.com/v1/me/top/tracks?limit=10&time_range=short_term', {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }),
          fetch('https://api.spotify.com/v1/me/top/artists?limit=10&time_range=short_term', {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }),
        ]);

        const tracksData = await tracksRes.json();
        const artistsData = await artistsRes.json();

        setTopTracks(tracksData.items || []);
        setTopArtists(artistsData.items || []);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session]);

  if (loading || !session?.accessToken) {
    return <LoadingState />;
  }

  const topGenres = getTopGenres(topArtists, 3);
  const topGenre = topGenres[0]?.genre || 'Various';

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Welcome back!</h1>
          <p className="text-spotify-gray">Here's your music overview for the last 4 weeks</p>
        </div>

        {/* Currently Playing Widget */}
        <CurrentlyPlaying accessToken={session.accessToken} />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Top Tracks"
            value={topTracks.length}
            icon={<Music className="w-5 h-5" />}
            gradient="from-spotify-green/20 to-transparent"
          />
          <StatCard
            label="Top Artists"
            value={topArtists.length}
            icon={<Mic2 className="w-5 h-5" />}
            gradient="from-purple-500/20 to-transparent"
          />
          <StatCard
            label="Favorite Genre"
            value={topGenre}
            icon={<Headphones className="w-5 h-5" />}
            gradient="from-pink-500/20 to-transparent"
          />
          <StatCard
            label="Listening Streak"
            value="7 days"
            trend={12}
            icon={<TrendingUp className="w-5 h-5" />}
            gradient="from-blue-500/20 to-transparent"
          />
        </div>

        {/* Top Tracks Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Your Top 10 Tracks</h2>
            <a
              href="/dashboard/tracks"
              className="text-sm text-spotify-green hover:underline"
            >
              See all
            </a>
          </div>
          <div className="space-y-3">
            {topTracks.slice(0, 5).map((track, index) => (
              <TrackCard key={track.id} track={track} rank={index + 1} />
            ))}
          </div>
        </div>

        {/* Top Artists Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Your Top Artists</h2>
            <a
              href="/dashboard/artists"
              className="text-sm text-spotify-green hover:underline"
            >
              See all
            </a>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {topArtists.slice(0, 5).map((artist) => (
              <a
                key={artist.id}
                href={artist.external_urls.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative bg-spotify-darkgray rounded-lg p-4 hover:bg-spotify-lightgray/30 transition-all duration-200"
              >
                <div className="relative w-full aspect-square rounded-full overflow-hidden mb-3 ring-2 ring-spotify-lightgray/20 group-hover:ring-spotify-green/50 transition-all">
                  {artist.images?.[0] ? (
                    <Image
                      src={artist.images[0].url}
                      alt={artist.name}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-spotify-lightgray flex items-center justify-center">
                      <Mic2 className="w-12 h-12 text-spotify-gray" />
                    </div>
                  )}
                </div>
                <h3 className="font-semibold text-center truncate group-hover:text-spotify-green transition-colors">
                  {artist.name}
                </h3>
                {artist.genres?.[0] && (
                  <p className="text-xs text-spotify-gray text-center truncate mt-1">
                    {artist.genres[0]}
                  </p>
                )}
              </a>
            ))}
          </div>
        </div>

        {/* Genre Distribution */}
        <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
          <h2 className="text-xl font-bold mb-4">Top Genres</h2>
          <div className="space-y-3">
            {topGenres.map((genre, index) => (
              <div key={genre.genre}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium capitalize">{genre.genre}</span>
                  <span className="text-xs text-spotify-gray">{genre.count} artists</span>
                </div>
                <div className="h-2 bg-spotify-lightgray rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-spotify-green to-green-400 rounded-full transition-all duration-500"
                    style={{ width: `${(genre.count / topGenres[0].count) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
