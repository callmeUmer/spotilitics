import {
  TopTracksResponse,
  TopArtistsResponse,
  CurrentlyPlaying,
  RecentlyPlayed,
  AudioFeatures,
  UserProfile,
  TimeRange,
} from '@/types/spotify';

const SPOTIFY_API_BASE = 'https://api.spotify.com/v1';

export class SpotifyAPI {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  private async fetchSpotify(endpoint: string) {
    const response = await fetch(`${SPOTIFY_API_BASE}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Spotify API error: ${response.statusText}`);
    }

    return response.json();
  }

  async getCurrentUser(): Promise<UserProfile> {
    return this.fetchSpotify('/me');
  }

  async getTopTracks(timeRange: TimeRange = 'medium_term', limit = 50): Promise<TopTracksResponse> {
    return this.fetchSpotify(`/me/top/tracks?time_range=${timeRange}&limit=${limit}`);
  }

  async getTopArtists(timeRange: TimeRange = 'medium_term', limit = 50): Promise<TopArtistsResponse> {
    return this.fetchSpotify(`/me/top/artists?time_range=${timeRange}&limit=${limit}`);
  }

  async getCurrentlyPlaying(): Promise<CurrentlyPlaying> {
    return this.fetchSpotify('/me/player/currently-playing');
  }

  async getRecentlyPlayed(limit = 50): Promise<RecentlyPlayed> {
    return this.fetchSpotify(`/me/player/recently-played?limit=${limit}`);
  }

  async getAudioFeatures(trackIds: string[]): Promise<{ audio_features: AudioFeatures[] }> {
    const ids = trackIds.join(',');
    return this.fetchSpotify(`/audio-features?ids=${ids}`);
  }

  async getAudioFeaturesForTrack(trackId: string): Promise<AudioFeatures> {
    return this.fetchSpotify(`/audio-features/${trackId}`);
  }
}

// Utility functions for calculating statistics
export function calculateAverageAudioFeatures(features: AudioFeatures[]): Omit<AudioFeatures, 'id' | 'duration_ms' | 'time_signature'> {
  const avg = features.reduce(
    (acc, feature) => ({
      danceability: acc.danceability + feature.danceability,
      energy: acc.energy + feature.energy,
      key: acc.key + feature.key,
      loudness: acc.loudness + feature.loudness,
      mode: acc.mode + feature.mode,
      speechiness: acc.speechiness + feature.speechiness,
      acousticness: acc.acousticness + feature.acousticness,
      instrumentalness: acc.instrumentalness + feature.instrumentalness,
      liveness: acc.liveness + feature.liveness,
      valence: acc.valence + feature.valence,
      tempo: acc.tempo + feature.tempo,
    }),
    {
      danceability: 0,
      energy: 0,
      key: 0,
      loudness: 0,
      mode: 0,
      speechiness: 0,
      acousticness: 0,
      instrumentalness: 0,
      liveness: 0,
      valence: 0,
      tempo: 0,
    }
  );

  const count = features.length;
  return {
    danceability: avg.danceability / count,
    energy: avg.energy / count,
    key: avg.key / count,
    loudness: avg.loudness / count,
    mode: avg.mode / count,
    speechiness: avg.speechiness / count,
    acousticness: avg.acousticness / count,
    instrumentalness: avg.instrumentalness / count,
    liveness: avg.liveness / count,
    valence: avg.valence / count,
    tempo: avg.tempo / count,
  };
}

export function formatDuration(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function getTopGenres(artists: any[], limit = 5): { genre: string; count: number }[] {
  const genreCounts: Record<string, number> = {};

  artists.forEach((artist) => {
    artist.genres?.forEach((genre: string) => {
      genreCounts[genre] = (genreCounts[genre] || 0) + 1;
    });
  });

  return Object.entries(genreCounts)
    .map(([genre, count]) => ({ genre, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
