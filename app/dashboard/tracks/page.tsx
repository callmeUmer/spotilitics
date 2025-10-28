'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import TrackCard from '@/components/TrackCard';
import TimeRangeSelector from '@/components/TimeRangeSelector';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';
import { Music } from 'lucide-react';
import { SpotifyTrack, TimeRange, AudioFeatures } from '@/types/spotify';

export default function TopTracksPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('medium_term');
  const [tracks, setTracks] = useState<SpotifyTrack[]>([]);
  const [audioFeatures, setAudioFeatures] = useState<Record<string, AudioFeatures>>({});

  useEffect(() => {
    const fetchTracks = async () => {
      if (!session?.accessToken) return;

      setLoading(true);
      try {
        const response = await fetch(
          `https://api.spotify.com/v1/me/top/tracks?limit=50&time_range=${timeRange}`,
          {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        );

        const data = await response.json();
        setTracks(data.items || []);

        // Fetch audio features for tracks
        if (data.items && data.items.length > 0) {
          const trackIds = data.items.map((track: SpotifyTrack) => track.id).join(',');
          const featuresResponse = await fetch(
            `https://api.spotify.com/v1/audio-features?ids=${trackIds}`,
            {
              headers: { Authorization: `Bearer ${session.accessToken}` },
            }
          );

          const featuresData = await featuresResponse.json();
          const featuresMap: Record<string, AudioFeatures> = {};
          featuresData.audio_features?.forEach((feature: AudioFeatures) => {
            if (feature) {
              featuresMap[feature.id] = feature;
            }
          });
          setAudioFeatures(featuresMap);
        }
      } catch (error) {
        console.error('Error fetching top tracks:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTracks();
  }, [session, timeRange]);

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Top Tracks</h1>
            <p className="text-spotify-gray">
              Your most played tracks {timeRange === 'short_term' ? 'in the last 4 weeks' : timeRange === 'medium_term' ? 'in the last 6 months' : 'of all time'}
            </p>
          </div>
          <TimeRangeSelector selected={timeRange} onChange={setTimeRange} />
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Total Tracks</p>
            <p className="text-3xl font-bold">{tracks.length}</p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Unique Artists</p>
            <p className="text-3xl font-bold">
              {new Set(tracks.flatMap(track => track.artists.map(a => a.id))).size}
            </p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Total Duration</p>
            <p className="text-3xl font-bold">
              {Math.floor(tracks.reduce((acc, track) => acc + track.duration_ms, 0) / 1000 / 60)} min
            </p>
          </div>
        </div>

        {/* Tracks List */}
        {tracks.length === 0 ? (
          <EmptyState
            title="No tracks found"
            description="Start listening to music on Spotify to see your top tracks here"
            icon={<Music className="w-12 h-12 text-spotify-gray" />}
          />
        ) : (
          <div className="space-y-3">
            {tracks.map((track, index) => {
              const features = audioFeatures[track.id];
              return (
                <TrackCard
                  key={track.id}
                  track={track}
                  rank={index + 1}
                  audioFeatures={
                    features
                      ? {
                          energy: features.energy,
                          danceability: features.danceability,
                          valence: features.valence,
                        }
                      : undefined
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
