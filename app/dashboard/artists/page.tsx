'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import ArtistCard from '@/components/ArtistCard';
import TimeRangeSelector from '@/components/TimeRangeSelector';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import { Mic2 } from 'lucide-react';
import { SpotifyArtist, TimeRange } from '@/types/spotify';
import { getTopGenres } from '@/lib/spotify';

export default function TopArtistsPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('medium_term');
  const [artists, setArtists] = useState<SpotifyArtist[]>([]);

  useEffect(() => {
    const fetchArtists = async () => {
      if (!session?.accessToken) return;

      setLoading(true);
      try {
        const response = await fetch(
          `https://api.spotify.com/v1/me/top/artists?limit=50&time_range=${timeRange}`,
          {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        );

        const data = await response.json();
        setArtists(data.items || []);
      } catch (error) {
        console.error('Error fetching top artists:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchArtists();
  }, [session, timeRange]);

  if (loading) {
    return <LoadingState />;
  }

  const topGenres = getTopGenres(artists, 10);
  const avgPopularity = artists.length > 0
    ? Math.round(artists.reduce((acc, artist) => acc + (artist.popularity || 0), 0) / artists.length)
    : 0;

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Top Artists</h1>
            <p className="text-spotify-gray">
              Your most listened artists {timeRange === 'short_term' ? 'in the last 4 weeks' : timeRange === 'medium_term' ? 'in the last 6 months' : 'of all time'}
            </p>
          </div>
          <TimeRangeSelector selected={timeRange} onChange={setTimeRange} />
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Total Artists</p>
            <p className="text-3xl font-bold">{artists.length}</p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Top Genre</p>
            <p className="text-3xl font-bold capitalize truncate">
              {topGenres[0]?.genre || 'N/A'}
            </p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Avg Popularity</p>
            <p className="text-3xl font-bold">{avgPopularity}%</p>
          </div>
        </div>

        {/* Genre Distribution */}
        {topGenres.length > 0 && (
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <h2 className="text-xl font-bold mb-4">Genre Distribution</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {topGenres.map((genre) => (
                <div key={genre.genre}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium capitalize">{genre.genre}</span>
                    <span className="text-xs text-spotify-gray">{genre.count} artists</span>
                  </div>
                  <div className="h-2 bg-spotify-lightgray rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                      style={{ width: `${(genre.count / topGenres[0].count) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Artists List */}
        {artists.length === 0 ? (
          <EmptyState
            title="No artists found"
            description="Start listening to music on Spotify to see your top artists here"
            icon={<Mic2 className="w-12 h-12 text-spotify-gray" />}
          />
        ) : (
          <div className="space-y-3">
            {artists.map((artist, index) => (
              <ArtistCard key={artist.id} artist={artist} rank={index + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
