'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import TimeRangeSelector from '@/components/TimeRangeSelector';
import LoadingState from '@/components/LoadingState';
import { TimeRange, AudioFeatures } from '@/types/spotify';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function AudioAnalysisPage() {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<TimeRange>('medium_term');
  const [audioFeatures, setAudioFeatures] = useState<AudioFeatures[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) return;

      setLoading(true);
      try {
        // Get top tracks
        const tracksResponse = await fetch(
          `https://api.spotify.com/v1/me/top/tracks?limit=50&time_range=${timeRange}`,
          {
            headers: { Authorization: `Bearer ${session.accessToken}` },
          }
        );
        const tracksData = await tracksResponse.json();

        // Get audio features for tracks
        if (tracksData.items && tracksData.items.length > 0) {
          const trackIds = tracksData.items.map((track: any) => track.id).join(',');
          const featuresResponse = await fetch(
            `https://api.spotify.com/v1/audio-features?ids=${trackIds}`,
            {
              headers: { Authorization: `Bearer ${session.accessToken}` },
            }
          );
          const featuresData = await featuresResponse.json();
          setAudioFeatures(featuresData.audio_features?.filter((f: any) => f !== null) || []);
        }
      } catch (error) {
        console.error('Error fetching audio analysis:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session, timeRange]);

  if (loading) {
    return <LoadingState />;
  }

  // Calculate averages
  const avgFeatures = audioFeatures.length > 0 ? {
    danceability: audioFeatures.reduce((acc, f) => acc + f.danceability, 0) / audioFeatures.length,
    energy: audioFeatures.reduce((acc, f) => acc + f.energy, 0) / audioFeatures.length,
    valence: audioFeatures.reduce((acc, f) => acc + f.valence, 0) / audioFeatures.length,
    acousticness: audioFeatures.reduce((acc, f) => acc + f.acousticness, 0) / audioFeatures.length,
    instrumentalness: audioFeatures.reduce((acc, f) => acc + f.instrumentalness, 0) / audioFeatures.length,
    speechiness: audioFeatures.reduce((acc, f) => acc + f.speechiness, 0) / audioFeatures.length,
    tempo: audioFeatures.reduce((acc, f) => acc + f.tempo, 0) / audioFeatures.length,
    loudness: audioFeatures.reduce((acc, f) => acc + f.loudness, 0) / audioFeatures.length,
  } : null;

  // Radar chart data
  const radarData = avgFeatures ? [
    { feature: 'Danceability', value: avgFeatures.danceability },
    { feature: 'Energy', value: avgFeatures.energy },
    { feature: 'Valence', value: avgFeatures.valence },
    { feature: 'Acousticness', value: avgFeatures.acousticness },
    { feature: 'Instrumentalness', value: avgFeatures.instrumentalness },
    { feature: 'Speechiness', value: avgFeatures.speechiness },
  ] : [];

  // Key distribution
  const keyNames = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const keyCounts: Record<number, number> = {};
  audioFeatures.forEach((f) => {
    keyCounts[f.key] = (keyCounts[f.key] || 0) + 1;
  });
  const keyData = Object.entries(keyCounts)
    .map(([key, count]) => ({
      name: keyNames[parseInt(key)] || 'Unknown',
      count,
    }))
    .sort((a, b) => b.count - a.count);

  // Mode distribution (Major vs Minor)
  const modeCounts = { major: 0, minor: 0 };
  audioFeatures.forEach((f) => {
    if (f.mode === 1) modeCounts.major++;
    else modeCounts.minor++;
  });
  const modeData = [
    { name: 'Major', value: modeCounts.major },
    { name: 'Minor', value: modeCounts.minor },
  ];

  const COLORS = ['#1DB954', '#8A2BE2', '#FF1493', '#00CED1', '#FFD700', '#FF6347'];

  return (
    <div className="min-h-screen bg-spotify-black">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Audio Analysis</h1>
            <p className="text-spotify-gray">
              Deep dive into your music's audio characteristics
            </p>
          </div>
          <TimeRangeSelector selected={timeRange} onChange={setTimeRange} />
        </div>

        {/* Summary Stats */}
        {avgFeatures && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
              <p className="text-sm text-spotify-gray mb-1">Avg Tempo</p>
              <p className="text-3xl font-bold">{Math.round(avgFeatures.tempo)} BPM</p>
            </div>
            <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
              <p className="text-sm text-spotify-gray mb-1">Avg Energy</p>
              <p className="text-3xl font-bold">{Math.round(avgFeatures.energy * 100)}%</p>
            </div>
            <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
              <p className="text-sm text-spotify-gray mb-1">Avg Mood</p>
              <p className="text-3xl font-bold">{Math.round(avgFeatures.valence * 100)}%</p>
            </div>
            <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
              <p className="text-sm text-spotify-gray mb-1">Avg Loudness</p>
              <p className="text-3xl font-bold">{avgFeatures.loudness.toFixed(1)} dB</p>
            </div>
          </div>
        )}

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Radar Chart */}
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <h2 className="text-xl font-bold mb-4">Audio Features Profile</h2>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#282828" />
                <PolarAngleAxis dataKey="feature" tick={{ fill: '#B3B3B3', fontSize: 12 }} />
                <PolarRadiusAxis tick={{ fill: '#B3B3B3' }} domain={[0, 1]} />
                <Radar
                  name="Features"
                  dataKey="value"
                  stroke="#1DB954"
                  fill="#1DB954"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Key Distribution */}
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <h2 className="text-xl font-bold mb-4">Key Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={keyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#282828" />
                <XAxis dataKey="name" tick={{ fill: '#B3B3B3' }} />
                <YAxis tick={{ fill: '#B3B3B3' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#181818',
                    border: '1px solid #282828',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#FFFFFF' }}
                />
                <Bar dataKey="count" fill="#1DB954" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Mode Distribution */}
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <h2 className="text-xl font-bold mb-4">Major vs Minor</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={modeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {modeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#181818',
                    border: '1px solid #282828',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Feature Breakdown */}
          <div className="bg-spotify-darkgray rounded-xl border border-spotify-lightgray/20 p-6">
            <h2 className="text-xl font-bold mb-4">Feature Breakdown</h2>
            <div className="space-y-4">
              {avgFeatures && [
                { name: 'Danceability', value: avgFeatures.danceability, color: 'from-spotify-green to-green-400' },
                { name: 'Energy', value: avgFeatures.energy, color: 'from-purple-500 to-pink-500' },
                { name: 'Valence (Mood)', value: avgFeatures.valence, color: 'from-pink-500 to-red-500' },
                { name: 'Acousticness', value: avgFeatures.acousticness, color: 'from-blue-500 to-cyan-500' },
                { name: 'Instrumentalness', value: avgFeatures.instrumentalness, color: 'from-yellow-500 to-orange-500' },
                { name: 'Speechiness', value: avgFeatures.speechiness, color: 'from-red-500 to-pink-500' },
              ].map((feature) => (
                <div key={feature.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{feature.name}</span>
                    <span className="text-sm text-spotify-gray">{Math.round(feature.value * 100)}%</span>
                  </div>
                  <div className="h-2 bg-spotify-lightgray rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-gradient-to-r ${feature.color} rounded-full transition-all duration-500`}
                      style={{ width: `${feature.value * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
