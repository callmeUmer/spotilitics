'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import LoadingState from '@/components/LoadingState';
import TrackCard from '@/components/TrackCard';
import { SpotifyTrack } from '@/types/spotify';
import { format, parseISO, startOfDay, subDays } from 'date-fns';

interface PlayHistoryItem {
  track: SpotifyTrack;
  played_at: string;
}

export default function ListeningHistoryPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [recentTracks, setRecentTracks] = useState<PlayHistoryItem[]>([]);
  const [heatmapData, setHeatmapData] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchHistory = async () => {
      if (!session?.accessToken) return;

      setLoading(true);
      try {
        const response = await fetch(
          'https://api.spotify.com/v1/me/player/recently-played?limit=50',
          {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        );

        const data = await response.json();
        setRecentTracks(data.items || []);

        // Process heatmap data
        const dateCounts: Record<string, number> = {};
        data.items?.forEach((item: PlayHistoryItem) => {
          const date = format(startOfDay(parseISO(item.played_at)), 'yyyy-MM-dd');
          dateCounts[date] = (dateCounts[date] || 0) + 1;
        });
        setHeatmapData(dateCounts);
      } catch (error) {
        console.error('Error fetching listening history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [session]);

  if (loading) {
    return <LoadingState />;
  }

  // Generate last 30 days for heatmap
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i);
    return format(date, 'yyyy-MM-dd');
  });

  const maxPlays = Math.max(...Object.values(heatmapData), 1);

  // Group tracks by date
  const tracksByDate: Record<string, PlayHistoryItem[]> = {};
  recentTracks.forEach((item) => {
    const date = format(parseISO(item.played_at), 'yyyy-MM-dd');
    if (!tracksByDate[date]) {
      tracksByDate[date] = [];
    }
    tracksByDate[date].push(item);
  });

  const getHeatmapColor = (count: number) => {
    if (count === 0) return 'bg-spotify-lightgray/20';
    const intensity = count / maxPlays;
    if (intensity > 0.75) return 'bg-spotify-green';
    if (intensity > 0.5) return 'bg-spotify-green/70';
    if (intensity > 0.25) return 'bg-spotify-green/40';
    return 'bg-spotify-green/20';
  };

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Listening History</h1>
          <p className="text-spotify-gray">
            Your recently played tracks and activity calendar
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Recent Plays</p>
            <p className="text-3xl font-bold">{recentTracks.length}</p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Unique Tracks</p>
            <p className="text-3xl font-bold">
              {new Set(recentTracks.map((item) => item.track.id)).size}
            </p>
          </div>
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <p className="text-sm text-spotify-gray mb-1">Active Days</p>
            <p className="text-3xl font-bold">{Object.keys(heatmapData).length}</p>
          </div>
        </div>

        {/* Activity Calendar Heatmap */}
        <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
          <h2 className="text-xl font-bold mb-4">Activity Calendar (Last 30 Days)</h2>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-10 gap-2 min-w-max">
              {last30Days.map((date) => {
                const count = heatmapData[date] || 0;
                return (
                  <div
                    key={date}
                    className="group relative"
                    title={`${format(parseISO(date), 'MMM d')}: ${count} plays`}
                  >
                    <div
                      className={`w-12 h-12 rounded ${getHeatmapColor(count)} transition-all duration-200 hover:ring-2 hover:ring-spotify-white cursor-pointer`}
                    />
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-spotify-lightgray rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      {format(parseISO(date), 'MMM d')}: {count} plays
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <span className="text-xs text-spotify-gray">Less</span>
            <div className="flex gap-1">
              <div className="w-4 h-4 rounded bg-spotify-lightgray/20" />
              <div className="w-4 h-4 rounded bg-spotify-green/20" />
              <div className="w-4 h-4 rounded bg-spotify-green/40" />
              <div className="w-4 h-4 rounded bg-spotify-green/70" />
              <div className="w-4 h-4 rounded bg-spotify-green" />
            </div>
            <span className="text-xs text-spotify-gray">More</span>
          </div>
        </div>

        {/* Hour of Day Heatmap */}
        <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
          <h2 className="text-xl font-bold mb-4">Listening by Hour</h2>
          <div className="grid grid-cols-12 md:grid-cols-24 gap-2">
            {Array.from({ length: 24 }, (_, hour) => {
              const hourCounts = recentTracks.filter((item) => {
                const itemHour = parseISO(item.played_at).getHours();
                return itemHour === hour;
              }).length;

              const maxHourCount = Math.max(
                ...Array.from({ length: 24 }, (_, h) =>
                  recentTracks.filter((item) => parseISO(item.played_at).getHours() === h).length
                ),
                1
              );

              return (
                <div key={hour} className="flex flex-col items-center gap-1">
                  <div
                    className={`w-8 h-8 md:w-10 md:h-10 rounded ${getHeatmapColor(hourCounts)} transition-all duration-200 hover:ring-2 hover:ring-spotify-white cursor-pointer`}
                    title={`${hour}:00 - ${hourCounts} plays`}
                  />
                  <span className="text-[10px] text-spotify-gray">{hour}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recently Played Timeline */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Recently Played</h2>
          <div className="space-y-6">
            {Object.entries(tracksByDate)
              .sort(([dateA], [dateB]) => dateB.localeCompare(dateA))
              .map(([date, items]) => (
                <div key={date}>
                  <h3 className="text-lg font-semibold text-spotify-gray mb-3">
                    {format(parseISO(date), 'MMMM d, yyyy')}
                  </h3>
                  <div className="space-y-2">
                    {items.map((item, index) => (
                      <div key={`${item.track.id}-${index}`} className="flex items-center gap-3">
                        <span className="text-xs text-spotify-gray w-12">
                          {format(parseISO(item.played_at), 'HH:mm')}
                        </span>
                        <div className="flex-1">
                          <TrackCard track={item.track} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
