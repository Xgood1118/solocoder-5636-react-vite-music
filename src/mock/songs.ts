import { Song } from '../types/audio';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const mockSongs: Song[] = [
  {
    id: 'song-1',
    title: 'Midnight Dreams',
    artist: 'Aurora Nights',
    album: 'Ethereal Waves',
    duration: 245,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20album%20cover%20purple%20neon%20circle%20dark%20background&image_size=square_hd',
    fileSize: 4500000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000 * 7,
    playCount: 12,
    favorite: true,
  },
  {
    id: 'song-2',
    title: 'Electric Pulse',
    artist: 'Synthwave Collective',
    album: 'Retro Future',
    duration: 198,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=synthwave%20album%20cover%20retro%20sunset%20grid%20neon&image_size=square_hd',
    fileSize: 3800000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000 * 5,
    playCount: 8,
    favorite: false,
  },
  {
    id: 'song-3',
    title: 'Ocean Depths',
    artist: 'Deep Blue Sound',
    album: 'Underwater Symphony',
    duration: 312,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=deep%20ocean%20album%20cover%20blue%20underwater%20bubbles&image_size=square_hd',
    fileSize: 5200000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000 * 3,
    playCount: 5,
    favorite: true,
  },
  {
    id: 'song-4',
    title: 'Urban Jungle',
    artist: 'City Lights Orchestra',
    album: 'Metropolitan',
    duration: 267,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cityscape%20album%20cover%20night%20skyline%20neon%20lights&image_size=square_hd',
    fileSize: 4900000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000 * 2,
    playCount: 3,
    favorite: false,
  },
  {
    id: 'song-5',
    title: 'Cosmic Journey',
    artist: 'Star Voyager',
    album: 'Galactic Tales',
    duration: 289,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=space%20album%20cover%20galaxy%20stars%20nebula%20cosmic&image_size=square_hd',
    fileSize: 5100000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000,
    playCount: 6,
    favorite: true,
  },
  {
    id: 'song-6',
    title: 'Forest Whisper',
    artist: 'Nature Sounds Lab',
    album: 'Ambient Collection Vol. 1',
    duration: 345,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=forest%20album%20cover%20green%20misty%20trees%20nature&image_size=square_hd',
    fileSize: 6100000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now() - 86400000 * 10,
    playCount: 15,
    favorite: false,
  },
];

export const mockRecommendations: Song[] = [
  {
    id: 'rec-1',
    title: 'Crystal Rain',
    artist: 'Glass Symphony',
    album: 'Fragments',
    duration: 223,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=crystal%20glass%20album%20cover%20rain%20drops%20minimal&image_size=square_hd',
    fileSize: 4100000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now(),
    playCount: 0,
    favorite: false,
  },
  {
    id: 'rec-2',
    title: 'Velvet Night',
    artist: 'Dark Velvet',
    album: 'After Hours',
    duration: 278,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=velvet%20texture%20album%20cover%20dark%20red%20elegant&image_size=square_hd',
    fileSize: 5300000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now(),
    playCount: 0,
    favorite: false,
  },
  {
    id: 'rec-3',
    title: 'Neon Skyline',
    artist: 'Cyber Dreams',
    album: 'Digital Horizons',
    duration: 195,
    coverUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cyberpunk%20skyline%20album%20cover%20neon%20pink%20blue&image_size=square_hd',
    fileSize: 3700000,
    fileType: 'audio/mpeg',
    dateAdded: Date.now(),
    playCount: 0,
    favorite: false,
  },
];

export const sampleLrc = `[ti:Midnight Dreams]
[ar:Aurora Nights]
[al:Ethereal Waves]
[00:00.00]Midnight Dreams - Aurora Nights
[00:05.00]
[00:10.50]In the silence of the night
[00:15.20]Dreams take flight into the light
[00:20.80]Stars are dancing in the sky
[00:26.30]As the world says goodbye
[00:31.00]
[00:35.50]Midnight dreams, carry me away
[00:41.20]To a place where I can stay
[00:46.80]Forever young, forever free
[00:52.40]In the midnight melody
[00:58.00]
[01:05.00]Close your eyes and let it go
[01:10.50]Let the music touch your soul
[01:16.20]Feel the rhythm deep inside
[01:21.80]Let your spirit start to ride
[01:27.00]
[01:32.50]Midnight dreams, carry me away
[01:38.20]To a place where I can stay
[01:43.80]Forever young, forever free
[01:49.40]In the midnight melody
[01:55.00]
[02:10.00]Through the darkness we will find
[02:15.50]Peace of heart and peace of mind
[02:21.20]Every star becomes a friend
[02:26.80]Guiding us until the end
[02:32.00]
[02:38.00]Midnight dreams, carry me away
[02:44.00]To a place where I can stay
[02:50.00]Forever young, forever free
[02:56.00]In the midnight melody
[03:02.00]
[03:15.00]In the midnight melody...
[03:25.00]~
[03:35.00]~
[03:45.00]~
[04:00.00]~
[04:05.00]End`;
