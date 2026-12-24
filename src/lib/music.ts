// Background music for letters: a small, licensed library (CC-BY or public domain) served from R2
// at /music/<id>.mp3. Client-safe. Data copied from the music manifest; re-upload with
// scripts/upload-music.mjs.

export type TrackGroup =
	| 'romantic'
	| 'calm'
	| 'bright'
	| 'tender'
	| 'nostalgic'
	| 'playful'
	| 'birthday'
	| 'wedding'
	| 'lullaby'
	| 'holidays'
	| 'world'
	| 'spooky';

export interface Track {
	id: string;
	title: string;
	artist: string;
	/** 'PD' (public domain) or a CC-BY licence id */
	license: string;
	/** required credit line for CC-BY tracks */
	attribution: string;
	sourceUrl: string;
	seconds: number;
	/** which "More" section the track is listed under */
	group: TrackGroup;
	moods: string[];
	occasions: string[];
}

export const TRACKS: Track[] = [
	{
		id: 'there-is-romance',
		title: 'There is Romance',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"There is Romance" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100044',
		seconds: 150,
		group: 'romantic',
		moods: ['romantic', 'tender', 'piano'],
		occasions: ['love', 'anniversary', 'valentines', 'proposal', 'engagement', 'secretadmirer']
	},
	{
		id: 'touching-moments-melody',
		title: 'Touching Moments Four - Melody',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Touching Moments Four - Melody" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100040',
		seconds: 109,
		group: 'romantic',
		moods: ['romantic', 'gentle', 'piano'],
		occasions: ['love', 'anniversary', 'missyou', 'longdistance']
	},
	{
		id: 'clair-de-lune-goedhart',
		title: 'Clair de lune (Suite bergamasque, Debussy)',
		artist: 'Laurens Goedhart (piano); composed by Claude Debussy',
		license: 'CC-BY-3.0',
		attribution:
			'"Clair de lune" (Debussy), performed by Laurens Goedhart. Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/). Via Wikimedia Commons.',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Clair_de_lune_(Claude_Debussy)_Suite_bergamasque.ogg',
		seconds: 150,
		group: 'romantic',
		moods: ['romantic', 'dreamy', 'piano'],
		occasions: ['love', 'anniversary', 'valentines', 'missyou', 'longdistance']
	},
	{
		id: 'dreamer',
		title: 'Dreamer',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Dreamer" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600043',
		seconds: 150,
		group: 'calm',
		moods: ['calm', 'gentle', 'piano'],
		occasions: ['thinking', 'justbecause', 'missyou', 'friendship', 'getwell']
	},
	{
		id: 'gymnopedie-no-1',
		title: 'Gymnopedie No. 1',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Gymnopedie No. 1" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787',
		seconds: 150,
		group: 'calm',
		moods: ['calm', 'reflective', 'piano'],
		occasions: ['thinking', 'justbecause', 'getwell', 'apology']
	},
	{
		id: 'somewhere-sunny',
		title: 'Somewhere Sunny',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Somewhere Sunny" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100493',
		seconds: 60,
		group: 'calm',
		moods: ['calm', 'warm', 'guitar'],
		occasions: ['justbecause', 'friendship', 'thanks', 'encouragement']
	},
	{
		id: 'happy-alley',
		title: 'Happy Alley',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Happy Alley" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100482',
		seconds: 80,
		group: 'bright',
		moods: ['happy', 'upbeat', 'bright'],
		occasions: ['congrats', 'promotion', 'newjob', 'graduation', 'goodluck']
	},
	{
		id: 'winner-winner',
		title: 'Winner Winner!',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Winner Winner!" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400036',
		seconds: 150,
		group: 'bright',
		moods: ['happy', 'celebration', 'playful'],
		occasions: ['congrats', 'graduation', 'milestone', 'promotion', 'birthday']
	},
	{
		id: 'beachfront-celebration',
		title: 'Beachfront Celebration',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Beachfront Celebration" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200022',
		seconds: 150,
		group: 'bright',
		moods: ['happy', 'celebration', 'tropical'],
		occasions: ['congrats', 'newhome', 'newbusiness', 'invitation', 'birthday']
	},
	{
		id: 'heartwarming',
		title: 'Heartwarming',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Heartwarming" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100207',
		seconds: 72,
		group: 'bright',
		moods: ['happy', 'warm', 'piano'],
		occasions: ['thanks', 'friendship', 'welcome', 'mothersday', 'fathersday', 'teacher']
	},
	{
		id: 'happy-birthday-to-you',
		title: 'Happy Birthday to You',
		artist: 'Pracchia-78 (Wikimedia Commons); melody by Mildred J. Hill & Patty Hill',
		license: 'PD',
		attribution: '',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Happy_Birthday_to_You.ogg',
		seconds: 86,
		group: 'birthday',
		moods: ['happy', 'birthday', 'synth'],
		occasions: ['birthday']
	},
	{
		id: 'its-your-birthday-instrumental',
		title: "It's Your Birthday! (Instrumental Version)",
		artist: 'Monk Turner + Fascinoma',
		license: 'CC-BY-3.0',
		attribution:
			'"It\'s Your Birthday! (Instrumental Version)" by Monk Turner + Fascinoma. Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).',
		sourceUrl:
			'https://freemusicarchive.org/music/Monk_Turner__Fascinoma/The_New_Birthday_Song_Contest/Its_Your_Birthday_Instrumental/',
		seconds: 36,
		group: 'birthday',
		moods: ['happy', 'birthday', 'folk'],
		occasions: ['birthday']
	},
	{
		id: 'heartbreaking',
		title: 'Heartbreaking',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Heartbreaking" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100208',
		seconds: 96,
		group: 'tender',
		moods: ['sad', 'tender', 'piano'],
		occasions: ['sympathy', 'heartbreak', 'apology', 'petloss']
	},
	{
		id: 'sad-trio',
		title: 'Sad Trio',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Sad Trio" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100089',
		seconds: 150,
		group: 'tender',
		moods: ['sad', 'somber', 'chamber'],
		occasions: ['sympathy', 'remembrance', 'heartbreak']
	},
	{
		id: 'feather-waltz',
		title: 'Feather Waltz',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Feather Waltz" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100658',
		seconds: 90,
		group: 'tender',
		moods: ['gentle', 'melancholy', 'piano'],
		occasions: ['sympathy', 'remembrance', 'petloss', 'missyou']
	},
	{
		id: 'bittersweet',
		title: 'Bittersweet',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Bittersweet" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700004',
		seconds: 150,
		group: 'nostalgic',
		moods: ['nostalgic', 'bittersweet', 'cello'],
		occasions: ['farewell', 'leavingjob', 'retirement', 'missyou']
	},
	{
		id: 'peaceful-desolation',
		title: 'Peaceful Desolation',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Peaceful Desolation" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200017',
		seconds: 91,
		group: 'nostalgic',
		moods: ['nostalgic', 'hopeful', 'orchestral'],
		occasions: ['farewell', 'retirement', 'remembrance', 'milestone']
	},
	{
		id: 'reunited',
		title: 'Reunited',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Reunited" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200068',
		seconds: 71,
		group: 'nostalgic',
		moods: ['nostalgic', 'warm', 'piano'],
		occasions: ['welcomeback', 'friendship', 'missyou', 'longdistance']
	},
	{
		id: 'brahms-lullaby',
		title: 'Wiegenlied (Lullaby), Op. 49 No. 4',
		artist: 'Pracchia-78 (Wikimedia Commons); composed by Johannes Brahms',
		license: 'PD',
		attribution: '',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Johannes_Brahms_ninna_nanna_op_49_n_4.ogg',
		seconds: 109,
		group: 'lullaby',
		moods: ['lullaby', 'gentle', 'soothing'],
		occasions: ['newbaby', 'babyshower']
	},
	{
		id: 'melodie-victoria',
		title: 'Melodie Victoria',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Melodie Victoria" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100819',
		seconds: 150,
		group: 'lullaby',
		moods: ['lullaby', 'music-box', 'dreamy'],
		occasions: ['newbaby', 'babyshower', 'justbecause']
	},
	{
		id: 'wagner-bridal-chorus-piano',
		title: 'Wagner Bridal Chorus - piano',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Wagner Bridal Chorus - piano" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100022',
		seconds: 102,
		group: 'wedding',
		moods: ['wedding', 'tender', 'piano'],
		occasions: ['wedding', 'engagement', 'anniversary']
	},
	{
		id: 'wagner-bridal-chorus-organ',
		title: 'Wagner Bridal Chorus',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Wagner Bridal Chorus" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100021',
		seconds: 139,
		group: 'wedding',
		moods: ['wedding', 'majestic', 'organ'],
		occasions: ['wedding']
	},
	{
		id: 'canon-in-d-major',
		title: 'Canon in D Major',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Canon in D Major" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100301',
		seconds: 150,
		group: 'wedding',
		moods: ['wedding', 'romantic', 'strings', 'harp'],
		occasions: ['wedding', 'anniversary', 'engagement', 'love']
	},
	{
		id: 'jingle-bells',
		title: 'Jingle Bells',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Jingle Bells" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100187',
		seconds: 102,
		group: 'holidays',
		moods: ['festive', 'playful', 'bells'],
		occasions: ['christmas']
	},
	{
		id: 'silent-night',
		title: 'Silent Night',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Silent Night" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100075',
		seconds: 131,
		group: 'holidays',
		moods: ['festive', 'calm', 'piano'],
		occasions: ['christmas']
	},
	{
		id: 'we-wish-you-a-merry-christmas',
		title: 'We Wish you a Merry Christmas',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"We Wish you a Merry Christmas" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100369',
		seconds: 138,
		group: 'holidays',
		moods: ['festive', 'bright', 'orchestral'],
		occasions: ['christmas', 'newyear']
	},
	{
		id: 'auld-lang-syne-marine-band',
		title: 'Auld Lang Syne',
		artist: 'United States Marine Band',
		license: 'PD',
		attribution: '',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:%22Auld_Lang_Syne%22_performed_by_the_United_States_Marine_Band.mp3',
		seconds: 139,
		group: 'holidays',
		moods: ['nostalgic', 'festive', 'band'],
		occasions: ['newyear', 'farewell', 'friendship']
	},
	{
		id: 'auld-lang-syne-army-band',
		title: 'Auld Lang Syne',
		artist: 'United States Army Band',
		license: 'PD',
		attribution: '',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Auld_lang_syne_by_the_US_Army_Band.mp3',
		seconds: 59,
		group: 'holidays',
		moods: ['nostalgic', 'festive', 'band'],
		occasions: ['newyear', 'farewell']
	},
	{
		id: 'vadodora',
		title: 'Vadodora',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Vadodora" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400049',
		seconds: 150,
		group: 'world',
		moods: ['festive', 'indian', 'sitar', 'bansuri'],
		occasions: ['diwali', 'holi', 'navratri', 'ganesh']
	},
	{
		id: 'happy-sitar',
		title: 'Happy sitar',
		artist: 'Antti Luode',
		license: 'CC-BY-3.0',
		attribution:
			'"Happy sitar" by Antti Luode. Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Happy_sitar_(Antti_Luode).mp3',
		seconds: 150,
		group: 'world',
		moods: ['festive', 'indian', 'sitar', 'happy'],
		occasions: ['diwali', 'holi', 'rakhi', 'pongal']
	},
	{
		id: 'upbeat-sitar',
		title: 'Upbeat Sitar',
		artist: 'Antti Luode',
		license: 'CC-BY-3.0',
		attribution:
			'"Upbeat Sitar" by Antti Luode. Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Upbeat_Sitar_(Antti_Luode).mp3',
		seconds: 150,
		group: 'world',
		moods: ['festive', 'indian', 'sitar', 'upbeat'],
		occasions: ['holi', 'navratri', 'diwali', 'ganesh']
	},
	{
		id: 'desert-city',
		title: 'Desert City',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Desert City" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100564',
		seconds: 89,
		group: 'world',
		moods: ['middle-eastern', 'calm', 'dulcimer'],
		occasions: ['eid', 'ramadan']
	},
	{
		id: 'tabuk',
		title: 'Tabuk',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Tabuk" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100818',
		seconds: 150,
		group: 'world',
		moods: ['middle-eastern', 'calm', 'reverent', 'flute'],
		occasions: ['ramadan', 'eid']
	},
	{
		id: 'mystery-bazaar',
		title: 'Mystery Bazaar',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Mystery Bazaar" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700005',
		seconds: 150,
		group: 'world',
		moods: ['middle-eastern', 'calm', 'santur'],
		occasions: ['eid', 'ramadan']
	},
	{
		id: 'guzheng-city',
		title: 'Guzheng City',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Guzheng City" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2100001',
		seconds: 114,
		group: 'world',
		moods: ['chinese', 'bright', 'guzheng'],
		occasions: ['lunarnewyear']
	},
	{
		id: 'shenyang',
		title: 'Shenyang',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Shenyang" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600066',
		seconds: 150,
		group: 'world',
		moods: ['chinese', 'bright', 'erhu', 'pipa'],
		occasions: ['lunarnewyear']
	},
	{
		id: 'erhu-something',
		title: 'Erhu Something',
		artist: 'Antti Luode',
		license: 'CC-BY-3.0',
		attribution:
			'"Erhu Something" by Antti Luode. Licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).',
		sourceUrl: 'https://commons.wikimedia.org/wiki/File:Erhu_Something_(Antti_Luode).mp3',
		seconds: 150,
		group: 'world',
		moods: ['chinese', 'erhu'],
		occasions: ['lunarnewyear']
	},
	{
		id: 'mountain-king-musopen',
		title: 'In the Hall of the Mountain King (Peer Gynt Suite No. 1)',
		artist: 'Musopen Symphony; composed by Edvard Grieg',
		license: 'PD',
		attribution: '',
		sourceUrl:
			'https://commons.wikimedia.org/wiki/File:Grieg_-_Peer_Gynt_Suite_No._1,_Op._46_-_IV._In_the_Hall_of_the_Mountain_King_(Musopen_Symphony).flac',
		seconds: 150,
		group: 'spooky',
		moods: ['spooky', 'playful', 'orchestral'],
		occasions: ['halloween']
	},
	{
		id: 'danse-macabre',
		title: 'Danse Macabre',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Danse Macabre" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100546',
		seconds: 150,
		group: 'spooky',
		moods: ['spooky', 'dramatic', 'orchestral'],
		occasions: ['halloween']
	},
	{
		id: 'amazing-plan',
		title: 'Amazing Plan',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Amazing Plan" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100737',
		seconds: 87,
		group: 'spooky',
		moods: ['spooky', 'playful', 'piano'],
		occasions: ['halloween']
	},
	{
		id: 'monkeys-spinning-monkeys',
		title: 'Monkeys Spinning Monkeys',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Monkeys Spinning Monkeys" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011',
		seconds: 125,
		group: 'playful',
		moods: ['playful', 'silly', 'kids'],
		occasions: ['birthday', 'justbecause', 'newpet', 'friendship']
	},
	{
		id: 'fluffing-a-duck',
		title: 'Fluffing a Duck',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Fluffing a Duck" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100768',
		seconds: 67,
		group: 'playful',
		moods: ['playful', 'silly', 'kids'],
		occasions: ['justbecause', 'newpet', 'birthday']
	},
	{
		id: 'local-forecast',
		title: 'Local Forecast',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Local Forecast" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300010',
		seconds: 150,
		group: 'bright',
		moods: ['upbeat', 'light', 'jazzy'],
		occasions: ['coworker', 'newjob', 'promotion', 'thanks']
	},
	{
		id: 'easy-lemon-60',
		title: 'Easy Lemon (60 second)',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Easy Lemon (60 second)" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1200077',
		seconds: 63,
		group: 'bright',
		moods: ['light', 'relaxed', 'upbeat'],
		occasions: ['coworker', 'thanks', 'welcome', 'exams', 'goodluck']
	},
	{
		id: 'cheery-monday',
		title: 'Cheery Monday',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Cheery Monday" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700065',
		seconds: 80,
		group: 'bright',
		moods: ['upbeat', 'light', 'cheerful'],
		occasions: ['coworker', 'encouragement', 'exams', 'newjob']
	},
	{
		id: 'carefree',
		title: 'Carefree',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Carefree" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037',
		seconds: 150,
		group: 'bright',
		moods: ['carefree', 'upbeat', 'ukulele'],
		occasions: ['bonvoyage', 'newhome', 'justbecause']
	},
	{
		id: 'thatched-villagers',
		title: 'Thatched Villagers',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Thatched Villagers" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100720',
		seconds: 150,
		group: 'bright',
		moods: ['adventure', 'folk', 'bright'],
		occasions: ['bonvoyage', 'welcome', 'welcomeback']
	},
	{
		id: 'island-meet-and-greet',
		title: 'Island Meet and Greet',
		artist: 'Kevin MacLeod',
		license: 'CC-BY-4.0',
		attribution:
			'"Island Meet and Greet" Kevin MacLeod (incompetech.com) Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/',
		sourceUrl: 'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2000004',
		seconds: 150,
		group: 'bright',
		moods: ['tropical', 'bright', 'steel-drum'],
		occasions: ['bonvoyage', 'welcome', 'invitation']
	}
];

/** Display order and labels for the "More" list. */
export const GROUPS: { id: TrackGroup; label: string }[] = [
	{ id: 'romantic', label: 'Romantic' },
	{ id: 'calm', label: 'Calm' },
	{ id: 'bright', label: 'Bright & happy' },
	{ id: 'tender', label: 'Tender' },
	{ id: 'nostalgic', label: 'Nostalgic' },
	{ id: 'playful', label: 'Playful' },
	{ id: 'birthday', label: 'Birthday' },
	{ id: 'wedding', label: 'Wedding' },
	{ id: 'lullaby', label: 'Lullaby' },
	{ id: 'holidays', label: 'Holidays' },
	{ id: 'world', label: 'World' },
	{ id: 'spooky', label: 'Spooky' }
];

const BY_ID = new Map(TRACKS.map((t) => [t.id, t]));

export function getTrack(id: string | null | undefined): Track | undefined {
	return id ? BY_ID.get(id) : undefined;
}

export function isTrackId(id: unknown): id is string {
	return typeof id === 'string' && BY_ID.has(id);
}

export function musicUrl(id: string): string {
	return `/music/${id}.mp3`;
}

/** "Title — Artist (public domain)" or the CC-BY attribution line. */
export function creditFor(t: Track): string {
	return t.license === 'PD' ? `${t.title} — ${t.artist} (public domain)` : t.attribution;
}

export function formatDuration(seconds: number): string {
	return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;
}

/**
 * Moods that suit each occasion, best first. Used to fill suggestions after the tracks tagged
 * with the occasion itself, and for occasions no track is tagged with (holiday, easter, ...).
 */
const OCCASION_MOODS: Record<string, string[]> = {
	love: ['romantic', 'tender', 'dreamy', 'gentle', 'warm'],
	anniversary: ['romantic', 'tender', 'nostalgic'],
	valentines: ['romantic', 'tender', 'dreamy', 'warm'],
	proposal: ['romantic', 'tender', 'dreamy', 'gentle', 'warm'],
	engagement: ['romantic', 'wedding', 'happy'],
	wedding: ['wedding', 'romantic', 'tender'],
	secretadmirer: ['romantic', 'dreamy', 'tender', 'gentle'],
	longdistance: ['romantic', 'nostalgic', 'gentle'],
	missyou: ['gentle', 'nostalgic', 'romantic', 'calm'],
	thinking: ['calm', 'gentle', 'warm'],
	justbecause: ['calm', 'warm', 'playful', 'carefree'],
	friendship: ['warm', 'happy', 'nostalgic', 'carefree'],
	thanks: ['warm', 'happy', 'light', 'calm'],
	apology: ['tender', 'reflective', 'gentle', 'calm'],
	getwell: ['calm', 'gentle', 'warm', 'hopeful'],
	encouragement: ['hopeful', 'upbeat', 'warm', 'cheerful'],
	sympathy: ['sad', 'somber', 'gentle', 'reflective'],
	remembrance: ['somber', 'nostalgic', 'gentle', 'reflective'],
	petloss: ['gentle', 'sad', 'tender', 'calm'],
	heartbreak: ['sad', 'tender', 'reflective', 'calm'],
	congrats: ['celebration', 'happy', 'upbeat', 'bright'],
	graduation: ['celebration', 'happy', 'hopeful', 'upbeat'],
	milestone: ['celebration', 'hopeful', 'nostalgic', 'happy'],
	goodluck: ['upbeat', 'hopeful', 'cheerful', 'happy'],
	exams: ['light', 'cheerful', 'calm', 'upbeat'],
	birthday: ['birthday', 'celebration', 'happy', 'playful'],
	newjob: ['upbeat', 'light', 'cheerful', 'happy'],
	promotion: ['celebration', 'upbeat', 'happy', 'light'],
	coworker: ['light', 'upbeat', 'jazzy', 'cheerful', 'happy'],
	welcome: ['warm', 'light', 'bright', 'upbeat'],
	welcomeback: ['warm', 'nostalgic', 'bright', 'happy'],
	leavingjob: ['bittersweet', 'nostalgic', 'hopeful', 'light'],
	retirement: ['nostalgic', 'hopeful', 'warm', 'carefree'],
	farewell: ['bittersweet', 'nostalgic', 'hopeful', 'warm'],
	newbusiness: ['celebration', 'upbeat', 'bright', 'hopeful'],
	teacher: ['warm', 'happy', 'calm', 'light'],
	newhome: ['warm', 'carefree', 'happy', 'celebration'],
	bonvoyage: ['adventure', 'carefree', 'tropical', 'upbeat'],
	invitation: ['celebration', 'bright', 'happy', 'upbeat'],
	newbaby: ['lullaby', 'gentle', 'soothing', 'dreamy', 'calm'],
	babyshower: ['lullaby', 'playful', 'gentle', 'happy'],
	newpet: ['playful', 'silly', 'happy', 'carefree'],
	mothersday: ['warm', 'tender', 'gentle', 'happy'],
	fathersday: ['warm', 'nostalgic', 'happy', 'calm'],
	christmas: ['festive', 'bells', 'warm', 'calm'],
	holiday: ['festive', 'warm', 'calm', 'happy'],
	newyear: ['festive', 'nostalgic', 'celebration', 'hopeful'],
	thanksgiving: ['warm', 'calm', 'nostalgic', 'folk'],
	hanukkah: ['warm', 'calm', 'gentle', 'bright'],
	easter: ['bright', 'gentle', 'happy', 'carefree'],
	halloween: ['spooky', 'playful', 'dramatic'],
	diwali: ['indian', 'happy', 'bright', 'celebration'],
	holi: ['indian', 'upbeat', 'playful', 'happy'],
	navratri: ['indian', 'upbeat', 'celebration', 'happy'],
	ganesh: ['indian', 'reverent', 'celebration', 'happy'],
	rakhi: ['indian', 'warm', 'happy', 'tender'],
	pongal: ['indian', 'happy', 'bright', 'folk'],
	eid: ['middle-eastern', 'reverent', 'calm', 'warm'],
	ramadan: ['middle-eastern', 'reverent', 'calm', 'gentle'],
	lunarnewyear: ['chinese', 'bright', 'celebration', 'happy']
};

/**
 * Tracks so tied to one kind of event (a birthday song, Jingle Bells, a bridal march) that they
 * are only suggested by mood when the occasion asks for that mood by name.
 */
const SPECIFIC_MOODS = [
	'birthday',
	'festive',
	'spooky',
	'wedding',
	'lullaby',
	'indian',
	'middle-eastern',
	'chinese'
];

/** Moods kept out of suggestions unless the occasion asks for them. */
const SAD_MOODS = ['sad', 'somber', 'melancholy', 'bittersweet'];

const MIN_SUGGESTIONS = 6;

/** Tracks for an occasion: tagged with it first, then those whose moods fit, at least 6 when possible. */
export function tracksFor(occasion: string): Track[] {
	const tagged = TRACKS.filter((t) => t.occasions.includes(occasion));
	const moods = OCCASION_MOODS[occasion] ?? ['calm', 'warm', 'gentle'];
	const seen = new Set(tagged.map((t) => t.id));
	const scored: { t: Track; score: number }[] = [];
	for (const t of TRACKS) {
		if (seen.has(t.id)) continue;
		const offMood = (m: string) =>
			(SPECIFIC_MOODS.includes(m) || SAD_MOODS.includes(m)) && !moods.includes(m);
		if (t.moods.some(offMood)) continue;
		let score = 0;
		moods.forEach((m, i) => {
			if (t.moods.includes(m)) score += moods.length - i;
		});
		if (score > 0) scored.push({ t, score });
	}
	scored.sort((a, b) => b.score - a.score);
	const want = Math.max(MIN_SUGGESTIONS, tagged.length + 2);
	const fill = scored.slice(0, Math.max(0, want - tagged.length)).map((s) => s.t);
	return [...tagged, ...fill];
}
