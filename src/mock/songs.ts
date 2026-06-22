import { Song } from '../types/audio';

const generateId = () => Math.random().toString(36).substr(2, 9);

const lrc1 = `[ti:Midnight Dreams]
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
[03:25.00]♪
[03:35.00]♪
[03:45.00]♪
[04:00.00]♪
[04:05.00]End`;

const lrc2 = `[ti:Electric Pulse]
[ar:Synthwave Collective]
[al:Retro Future]
[00:00.00]Electric Pulse - Synthwave Collective
[00:08.00]
[00:12.00]Neon lights across the city
[00:18.00]Electric hearts beating as one
[00:24.00]Dancing through the digital age
[00:30.00]We were born under the sun
[00:36.00]
[00:42.00]Feel the pulse, the electric pulse
[00:48.00]Running through our veins tonight
[00:54.00]Feel the rush, the electric rush
[01:00.00]Everything will be alright
[01:06.00]
[01:12.00]Synthwave dreams in neon glow
[01:18.00]Memories we used to know
[01:24.00]Take me back to 1985
[01:30.00]Where the music came alive
[01:36.00]
[01:42.00]Feel the pulse, the electric pulse
[01:48.00]Running through our veins tonight
[01:54.00]Feel the rush, the electric rush
[02:00.00]Everything will be alright
[02:06.00]
[02:30.00]♪ Instrumental ♪
[03:00.00]♪
[03:18.00]End`;

const lrc3 = `[ti:Ocean Depths]
[ar:Deep Blue Sound]
[al:Underwater Symphony]
[00:00.00]Ocean Depths - Deep Blue Sound
[00:10.00]
[00:20.00]Diving down into the blue
[00:30.00]Where the sunlight disappears
[00:40.00]Mysteries are calling you
[00:50.00]Letting go of all your fears
[01:00.00]
[01:10.00]In the ocean deep and wide
[01:20.00]There's a world we've never seen
[01:30.00]Creatures moving with the tide
[01:40.00]Living in a dream
[01:50.00]
[02:00.00]Breathe in, breathe out
[02:10.00]Let the water carry you
[02:20.00]Sink down, drift down
[02:30.00]To a world that feels so new
[02:40.00]
[03:00.00]♪ Ambient Sounds ♪
[03:30.00]♪
[04:00.00]♪
[04:30.00]♪
[05:00.00]End`;

const lrc4 = `[ti:Urban Jungle]
[ar:City Lights Orchestra]
[al:Metropolitan]
[00:00.00]Urban Jungle - City Lights Orchestra
[00:08.00]
[00:15.00]Concrete towers touch the sky
[00:22.00]People rushing, passing by
[00:29.00]Taxi horns and subway trains
[00:36.00]City life inside our veins
[00:43.00]
[00:50.00]In the urban jungle we survive
[00:57.00]Making moves to stay alive
[01:04.00]Every corner holds a story
[01:11.00]Every heart beats for the glory
[01:18.00]
[01:25.00]City lights, shining bright
[01:32.00]Guide us through the endless night
[01:39.00]Streetlights glow, let it show
[01:46.00]Everything we need to know
[01:53.00]
[02:10.00]♪ Jazz Interlude ♪
[02:40.00]♪
[03:00.00]♪
[03:30.00]♪
[04:00.00]♪
[04:20.00]End`;

const lrc5 = `[ti:Cosmic Journey]
[ar:Star Voyager]
[al:Galactic Tales]
[00:00.00]Cosmic Journey - Star Voyager
[00:10.00]
[00:20.00]Leaving Earth behind today
[00:30.00]Heading for the Milky Way
[00:40.00]Stars are calling out our name
[00:50.00]Nothing here will be the same
[01:00.00]
[01:10.00]Faster than the speed of light
[01:20.00]Traveling through the endless night
[01:30.00]Galaxies are passing by
[01:40.00]Reaching for the distant sky
[01:50.00]
[02:00.00]We are stardust, we are light
[02:10.00]On this cosmic flight
[02:20.00]Infinite eternity
[02:30.00]This is our destiny
[02:40.00]
[03:00.00]♪ Space Ambient ♪
[03:30.00]♪
[04:00.00]♪
[04:30.00]End`;

const lrc6 = `[ti:Forest Whisper]
[ar:Nature Sounds Lab]
[al:Ambient Collection Vol. 1]
[00:00.00]Forest Whisper - Nature Sounds Lab
[00:15.00]
[00:30.00]♪ Birds chirping in the morning ♪
[00:45.00]
[01:00.00]Walking through the ancient trees
[01:15.00]Listen to the gentle breeze
[01:30.00]Leaves are rustling overhead
[01:45.00]Mossy ground beneath our tread
[02:00.00]
[02:15.00]Whispers in the forest deep
[02:30.00]Promises that nature keeps
[02:45.00]Every sound a sacred song
[03:00.00]This is where we all belong
[03:15.00]
[03:30.00]♪ Forest Ambience ♪
[04:00.00]♪
[04:30.00]♪
[05:00.00]♪
[05:30.00]End`;

export const mockLyrics = [lrc1, lrc2, lrc3, lrc4, lrc5, lrc6];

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
    lrc: lrc1,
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
    lrc: lrc2,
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
    lrc: lrc3,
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
    lrc: lrc4,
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
    lrc: lrc5,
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
    lrc: lrc6,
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
