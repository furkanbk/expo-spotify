// Mock library for the Smart Playlists prototype.
// The song pool is split into segments so the user-story numbers work out:
//   Gym Rap (64) + Old School Hip-Hop (58) + Running 170 BPM (40) = 162 songs,
//   20 duplicates -> 142 unique. Adding Pre-Game Hype (38) adds 32, skips 6 -> 174.

const seg = (text) =>
  text
    .trim()
    .split('\n')
    .map((line) => {
      const [title, artist] = line.split('|');
      return { title: title.trim(), artist: artist.trim() };
    });

// 54 songs: Gym Rap only
const GYM = seg(`
Till I Collapse|Eminem
HUMBLE.|Kendrick Lamar
Stronger|Kanye West
Power|Kanye West
SICKO MODE|Travis Scott
Lose Yourself|Eminem
Can't Hold Us|Macklemore & Ryan Lewis
X Gon' Give It to Ya|DMX
Remember the Name|Fort Minor
DNA.|Kendrick Lamar
Goosebumps|Travis Scott
Mask Off|Future
Black Skinhead|Kanye West
Not Afraid|Eminem
m.A.A.d city|Kendrick Lamar
All the Way Up|Fat Joe & Remy Ma
Started From the Bottom|Drake
Jumpman|Drake & Future
Bad and Boujee|Migos
Congratulations|Post Malone
Rockstar|Post Malone
HIGHEST IN THE ROOM|Travis Scott
Money Trees|Kendrick Lamar
King Kunta|Kendrick Lamar
Mercy|Kanye West
Otis|JAY-Z & Kanye West
Big Shot|Kendrick Lamar
God's Plan|Drake
Nonstop|Drake
Lucid Dreams|Juice WRLD
XO Tour Llif3|Lil Uzi Vert
Panda|Desiigner
Hot|Young Thug
Life Is Good|Future & Drake
Wake Up|Travis Scott
Godzilla|Eminem
Rap God|Eminem
The Box|Roddy Ricch
Mo Bamba|Sheck Wes
Look Alive|BlocBoy JB & Drake
Antidote|Travis Scott
Swang|Rae Sremmurd
No Role Modelz|J. Cole
Middle Child|J. Cole
a lot|21 Savage
Bank Account|21 Savage
Rich Flex|Drake & 21 Savage
Knife Talk|Drake
FE!N|Travis Scott
Carnival|¥$
First Person Shooter|Drake & J. Cole
Like That|Future & Metro Boomin
Euphoria|Kendrick Lamar
squabble up|Kendrick Lamar
`);

// 10 songs: Gym Rap + Old School Hip-Hop
const GYM_OLD = seg(`
In Da Club|50 Cent
Without Me|Eminem
Ruff Ryders' Anthem|DMX
Hypnotize|The Notorious B.I.G.
Still D.R.E.|Dr. Dre
Forgot About Dre|Dr. Dre
Party Up|DMX
Gold Digger|Kanye West
Hate It or Love It|The Game
Get Ur Freak On|Missy Elliott
`);

// 38 songs: Old School Hip-Hop only
const OLD = seg(`
Juicy|The Notorious B.I.G.
C.R.E.A.M.|Wu-Tang Clan
N.Y. State of Mind|Nas
Shook Ones, Pt. II|Mobb Deep
Nuthin' but a "G" Thang|Dr. Dre
California Love|2Pac
Gin and Juice|Snoop Dogg
It Was a Good Day|Ice Cube
Mass Appeal|Gang Starr
They Reminisce Over You|Pete Rock & C.L. Smooth
Scenario|A Tribe Called Quest
Can I Kick It?|A Tribe Called Quest
Electric Relaxation|A Tribe Called Quest
Ms. Jackson|OutKast
Rosa Parks|OutKast
93 'til Infinity|Souls of Mischief
Passin' Me By|The Pharcyde
Protect Ya Neck|Wu-Tang Clan
The World Is Yours|Nas
Big Poppa|The Notorious B.I.G.
Dead Presidents II|JAY-Z
Can't Knock the Hustle|JAY-Z
Hard Knock Life|JAY-Z
Regulate|Warren G
Shimmy Shimmy Ya|Ol' Dirty Bastard
Fight the Power|Public Enemy
Paid in Full|Eric B. & Rakim
The Message|Grandmaster Flash
Rapper's Delight|The Sugarhill Gang
Walk This Way|Run-DMC
It Takes Two|Rob Base & DJ E-Z Rock
Jump Around|House of Pain
Insane in the Brain|Cypress Hill
Ready or Not|Fugees
Doo Wop (That Thing)|Lauryn Hill
Ambitionz Az a Ridah|2Pac
Hail Mary|2Pac
Award Tour|A Tribe Called Quest
`);

// 10 songs: Old School Hip-Hop + Running 170 BPM
const OLD_RUN = seg(`
Hey Ya!|OutKast
B.O.B.|OutKast
Intergalactic|Beastie Boys
Sabotage|Beastie Boys
Mama Said Knock You Out|LL Cool J
Push It|Salt-N-Pepa
Jump|Kris Kross
Shake Ya Tailfeather|Nelly
Hot in Herre|Nelly
Get Low|Lil Jon & The East Side Boyz
`);

// 24 songs: Running 170 BPM only
const RUN = seg(`
Blinding Lights|The Weeknd
Levitating|Dua Lipa
Titanium|David Guetta
Wake Me Up|Avicii
Levels|Avicii
Don't Stop Me Now|Queen
Eye of the Tiger|Survivor
Mr. Brightside|The Killers
Uptown Funk|Mark Ronson
Seven Nation Army|The White Stripes
Pump It|Black Eyed Peas
Physical|Dua Lipa
Can't Stop the Feeling!|Justin Timberlake
Don't Start Now|Dua Lipa
Born to Run|Bruce Springsteen
Run the World (Girls)|Beyoncé
Firework|Katy Perry
Shut Up and Dance|WALK THE MOON
Midnight City|M83
Lose Control|Missy Elliott
Run Boy Run|Woodkid
Feel So Close|Calvin Harris
Summer|Calvin Harris
Animals|Martin Garrix
`);

// 6 songs: Running 170 BPM + Pre-Game Hype
const RUN_PRE = seg(`
Turn Down for What|DJ Snake & Lil Jon
Lean On|Major Lazer
Harlem Shake|Baauer
Party Rock Anthem|LMFAO
Till the World Ends|Britney Spears
Don't You Worry Child|Swedish House Mafia
`);

// 32 songs: Pre-Game Hype only
const PRE = seg(`
All I Do Is Win|DJ Khaled
Get Lucky|Daft Punk
One More Time|Daft Punk
Yeah!|Usher
Crazy in Love|Beyoncé
Hips Don't Lie|Shakira
Timber|Pitbull
Give Me Everything|Pitbull
Starships|Nicki Minaj
Super Bass|Nicki Minaj
Low|Flo Rida
Gangnam Style|PSY
Mr. Saxobeat|Alexandra Stan
Danza Kuduro|Don Omar
Despacito|Luis Fonsi
Taki Taki|DJ Snake
I Gotta Feeling|Black Eyed Peas
Dynamite|Taio Cruz
TiK ToK|Kesha
Sexy and I Know It|LMFAO
We Found Love|Rihanna
Where Have You Been|Rihanna
Bang Bang|Jessie J
Moves Like Jagger|Maroon 5
INDUSTRY BABY|Lil Nas X
Old Town Road|Lil Nas X
WAP|Cardi B
Bodak Yellow|Cardi B
Savage|Megan Thee Stallion
Hot Girl Summer|Megan Thee Stallion
Calm Down|Rema
Pepas|Farruko
`);

// Day 4 song and the rest of Discover Weekly
const DISCOVER = seg(`
Not Like Us|Kendrick Lamar
luther|Kendrick Lamar & SZA
Timeless|The Weeknd & Playboi Carti
Type Shit|Future & Metro Boomin
Pink + White|Frank Ocean
redrum|21 Savage
Prada|cassö
30 For 30|SZA
tv off|Kendrick Lamar
Houdini|Eminem
`);

const ALL = [...GYM, ...GYM_OLD, ...OLD, ...OLD_RUN, ...RUN, ...RUN_PRE, ...PRE, ...DISCOVER];

export const SONGS = {};
ALL.forEach((s, i) => {
  SONGS[`s${i}`] = { id: `s${i}`, ...s, length: 150 + ((i * 37) % 130) };
});

const ids = (from, to) => Array.from({ length: to - from + 1 }, (_, k) => `s${from + k}`);

// Segment boundaries in the pool
// 0-53 gym | 54-63 gym+old | 64-101 old | 102-111 old+run | 112-135 run
// 136-141 run+pre | 142-173 pre | 174 Not Like Us | 175-183 Discover Weekly
export const NOT_LIKE_US = 's174';

export const GRADIENTS = {
  gym: ['#E13300', '#F59B23'],
  old: ['#8D67AB', '#1E3264'],
  run: ['#148A08', '#B4E3A5'],
  pre: ['#DC148C', '#F0A0C8'],
  late: ['#1E3264', '#509BF5'],
  chill: ['#B49BC8', '#F037A5'],
  liked: ['#450AF5', '#C4EFD9'],
  discover: ['#0D73EC', '#8D67AB']
};

export const INITIAL_PLAYLISTS = {
  liked: { id: 'liked', name: 'Liked Songs', owner: 'Alex', gradient: GRADIENTS.liked, songIds: [...ids(0, 30), ...ids(64, 80), ...ids(112, 125)], system: true },
  discover: { id: 'discover', name: 'Discover Weekly', owner: 'Spotify', gradient: GRADIENTS.discover, songIds: ids(174, 183), system: true },
  gym: { id: 'gym', name: 'Gym Rap', owner: 'Alex', gradient: GRADIENTS.gym, songIds: ids(0, 63) },
  old: { id: 'old', name: 'Old School Hip-Hop', owner: 'Alex', gradient: GRADIENTS.old, songIds: ids(54, 111) },
  run: { id: 'run', name: 'Running 170 BPM', owner: 'Alex', gradient: GRADIENTS.run, songIds: ids(102, 141) },
  pre: { id: 'pre', name: 'Pre-Game Hype', owner: 'Alex', gradient: GRADIENTS.pre, songIds: ids(136, 173) },
  late: { id: 'late', name: 'Late Night Drive', owner: 'Alex', gradient: GRADIENTS.late, songIds: ids(20, 91) },
  chill: { id: 'chill', name: 'Chill Sundays', owner: 'Alex', gradient: GRADIENTS.chill, songIds: ids(120, 170) }
};

// order in Your Library and in the source picker
export const LIBRARY_ORDER = ['liked', 'discover', 'gym', 'old', 'run', 'pre', 'late', 'chill'];
export const PICKABLE = ['gym', 'old', 'run', 'pre', 'late', 'chill'];
