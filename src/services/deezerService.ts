import { config } from '../config/api';

export interface DeezerTrack {
  id: number;
  title: string;
  title_short: string;
  duration: number;
  preview: string;
  artist: {
    id: number;
    name: string;
  };
  album: {
    id: number;
    title: string;
    cover: string;
    cover_small: string;
    cover_medium: string;
    cover_big: string;
    cover_xl: string;
  };
}

export interface DeezerSearchResponse {
  data: DeezerTrack[];
  total: number;
  next?: string;
}

export interface SearchResult {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  previewUrl: string;
  coverUrl: string;
  coverUrlMedium: string;
}

// Safe URL initializer
const buildUrl = (endpoint: string): string => {
  const base = config.api.baseURL.endsWith('/')
    ? config.api.baseURL.slice(0, -1)
    : config.api.baseURL;

  const cleanEndpoint = endpoint.startsWith('/')
    ? endpoint
    : `/${endpoint}`;

  return `${base}${cleanEndpoint}`;
};

const makeRequest = async (url: string) => {
  try {
    let apiUrl: string;

    // Determine which endpoint to use based on URL
    if (url.includes('genre')) {
      const genreMatch = url.match(/genre:"([^"]+)"/);
      const limitMatch = url.match(/limit=(\d+)/);

      if (genreMatch) {
        const genre = genreMatch[1];
        const limit = limitMatch ? limitMatch[1] : '10';
        apiUrl = buildUrl(`/api/deezer/genre/${genre}?limit=${limit}`);
      } else {
        throw new Error('Invalid genre URL format');
      }
    } else if (url.includes('/search')) {
      const urlObj = new URL(`https://api.deezer.com${url}`);
      const query = urlObj.searchParams.get('q');
      const limit = urlObj.searchParams.get('limit') || '20';
      apiUrl = buildUrl(`/api/deezer/search?q=${encodeURIComponent(query || '')}&limit=${limit}`);
    } else if (url.includes('/chart')) {
      apiUrl = buildUrl('/api/deezer/chart');
    } else {
      throw new Error(`Unsupported endpoint: ${url}`);
    }

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('API Error:', errorMessage);

    const isProduction = process.env.NODE_ENV === 'production';
    if (!isProduction) {
      return await tryPublicProxies(url);
    }

    throw new Error('Could not connect to server');
  }
};

const tryPublicProxies = async (url: string) => {
  const publicProxies = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
    `https://corsproxy.io/?${encodeURIComponent(url)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`
  ];

  for (const proxyUrl of publicProxies) {
    try {
      const response = await fetch(proxyUrl);

      if (response.ok) {
        const data = await response.json();
        return data.contents ? JSON.parse(data.contents) : data;
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      continue;
    }
  }

  throw new Error('All connection methods failed');
};

export const searchTracks = async (query: string): Promise<SearchResult[]> => {
  if (!query.trim()) return [];

  try {
    const deezerUrl = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=25`;
    const data = await makeRequest(deezerUrl);

    // Filter only tracks that have preview available
    const tracksWithPreview = data.data.filter((track: DeezerTrack) => {
      const hasPreview = !!track.preview;
      return hasPreview;
    });

    // Show info of first tracks for debug
    if (tracksWithPreview.length === 0) {
      // Show some songs without preview for debug if no results
    }

    return tracksWithPreview.map((track: DeezerTrack) => ({
      id: track.id.toString(),
      title: track.title,
      artist: track.artist.name,
      album: track.album.title,
      duration: track.duration,
      previewUrl: track.preview,
      coverUrl: track.album.cover_medium,
      coverUrlMedium: track.album.cover_medium
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error searching tracks:', errorMessage);
    throw new Error('Could not load tracks. Please reload the page.');
  }
};

export const getPopularTracks = async (): Promise<SearchResult[]> => {
  try {
    const deezerUrl = 'https://api.deezer.com/chart/0/tracks?limit=20';
    const data = await makeRequest(deezerUrl);

    // Filter only tracks with preview available
    const tracksWithPreview = data.data.filter((track: DeezerTrack) => track.preview);

    return tracksWithPreview.map((track: DeezerTrack) => ({
      id: track.id.toString(),
      title: track.title,
      artist: track.artist.name,
      album: track.album.title,
      duration: track.duration,
      previewUrl: track.preview,
      coverUrl: track.album.cover_medium,
      coverUrlMedium: track.album.cover_medium
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error getting popular tracks:', errorMessage);

    // Fallback with mock data in Spanish
    return getSpanishMockTracks();
  }
};

export const searchTracksByGenre = async (genre: string, limit: number = 10): Promise<SearchResult[]> => {
  try {
    const deezerUrl = `https://api.deezer.com/search?q=genre:"${encodeURIComponent(genre)}"&limit=${limit}`;
    const data = await makeRequest(deezerUrl);

    // Filter only tracks with preview available
    const tracksWithPreview = data.data.filter((track: DeezerTrack) => track.preview);

    return tracksWithPreview.map((track: DeezerTrack) => ({
      id: track.id.toString(),
      title: track.title,
      artist: track.artist.name,
      album: track.album.title,
      duration: track.duration,
      previewUrl: track.preview,
      coverUrl: track.album.cover_medium,
      coverUrlMedium: track.album.cover_medium
    }));
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Error searching tracks for ${genre}:`, errorMessage);

    // Fallback with mock data
    return getGenreMockTracks(genre);
  }
};

// Spanish mock data as fallback for popular tracks
const getSpanishMockTracks = (): SearchResult[] => {
  return [
    {
      id: '1',
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      album: 'After Hours',
      duration: 200,
      previewUrl: '',
      coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
      coverUrlMedium: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop'
    },
    {
      id: '2',
      title: 'Save Your Tears',
      artist: 'The Weeknd',
      album: 'After Hours',
      duration: 215,
      previewUrl: '',
      coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
      coverUrlMedium: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop'
    },
    {
      id: '3',
      title: 'Levitating',
      artist: 'Dua Lipa',
      album: 'Future Nostalgia',
      duration: 203,
      previewUrl: '',
      coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
      coverUrlMedium: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop'
    },
    {
      id: '4',
      title: 'Don\'t Start Now',
      artist: 'Dua Lipa',
      album: 'Future Nostalgia',
      duration: 183,
      previewUrl: '',
      coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
      coverUrlMedium: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop'
    }
  ];
};

// Mock data by genre as fallback
const getGenreMockTracks = (genre: string): SearchResult[] => {
  const mockTracks: { [key: string]: SearchResult[] } = {
    pop: [
      {
        id: 'pop-1',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        duration: 200,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop'
      },
      {
        id: 'pop-2',
        title: 'Levitating',
        artist: 'Dua Lipa',
        album: 'Future Nostalgia',
        duration: 203,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=300&h=300&fit=crop'
      }
    ],
    rock: [
      {
        id: 'rock-1',
        title: 'Sweet Child O\'Mine',
        artist: 'Guns N\' Roses',
        album: 'Appetite for Destruction',
        duration: 356,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop'
      }
    ],
    hiphop: [
      {
        id: 'hiphop-1',
        title: 'God\'s Plan',
        artist: 'Drake',
        album: 'Scorpion',
        duration: 198,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=300&h=300&fit=crop'
      }
    ],
    electronic: [
      {
        id: 'electronic-1',
        title: 'Strobe',
        artist: 'deadmau5',
        album: 'For Lack of a Better Name',
        duration: 634,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&h=300&fit=crop'
      }
    ],
    latin: [
      {
        id: 'latin-1',
        title: 'Despacito',
        artist: 'Luis Fonsi',
        album: 'Vida',
        duration: 229,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=300&h=300&fit=crop'
      }
    ],
    chill: [
      {
        id: 'chill-1',
        title: 'Sunset Lover',
        artist: 'Petit Biscuit',
        album: 'Sunset Lover',
        duration: 183,
        previewUrl: '',
        coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop',
        coverUrlMedium: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=300&h=300&fit=crop'
      }
    ]
  };

  return mockTracks[genre] || mockTracks.pop;
};