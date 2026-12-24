/**
 * Occasions: what the letter is for. Drives the picker, default greeting and
 * sign-off, the writing-prompt chips, search, and the "coming up" festival row.
 *
 * Ids match the `occasions` values in src/lib/designs/catalog.json.
 */

export type OccasionGroup = 'feelings' | 'work' | 'milestones' | 'heart' | 'festivals';

export interface Prompt {
	/** guidance shown on a chip */
	label: string;
	/** sentence opener inserted into the letter when tapped; the writer keeps typing */
	starter: string;
}

export interface Occasion {
	id: string;
	name: string;
	emoji: string;
	group: OccasionGroup;
	/** one warm line for cards, ≤ 60 chars */
	blurb: string;
	/** default greeting, contains {name}, ≤ 40 chars */
	greeting: string;
	/** default sign-off, ≤ 30 chars */
	closing: string;
	prompts: Prompt[];
	/** search synonyms */
	keywords: string[];
	/** festivals only: ISO date (YYYY-MM-DD) per year */
	dates?: Record<number, string>;
}

export const GROUPS: { id: OccasionGroup; name: string; blurb: string }[] = [
	{ id: 'feelings', name: 'Everyday feelings', blurb: 'The things we mean to say more often.' },
	{ id: 'heart', name: 'Matters of the heart', blurb: 'Friendship, comfort, and quiet courage.' },
	{ id: 'milestones', name: 'Milestones', blurb: 'Big days, brave leaps, new chapters.' },
	{ id: 'work', name: 'Home & work', blurb: 'New doors, new desks, fond goodbyes.' },
	{ id: 'festivals', name: 'Festivals', blurb: 'Celebrations shared across the miles.' }
];

const p = (label: string, starter: string): Prompt => ({ label, starter });

export const OCCASION_LIST: Occasion[] = [
	// ───────────── feelings ─────────────
	{
		id: 'birthday',
		name: 'Birthday',
		emoji: '🎂',
		group: 'feelings',
		blurb: 'Another year of them. Tell them why it matters.',
		greeting: 'Happy birthday, {name}!',
		closing: 'With love, today and always,',
		prompts: [
			p(
				'A memory from this past year with them',
				'One of my favourite moments with you this year was '
			),
			p('Something about who they are now', 'Something I’ve noticed about you lately is '),
			p('What you hope the next year brings them', 'This year, I hope you finally get to '),
			p('Why the world is better with them in it', 'I’m so glad you were born, because ')
		],
		keywords: ['bday', 'birth day', 'turning', 'party', 'cake', 'age']
	},
	{
		id: 'thanks',
		name: 'Thank you',
		emoji: '🙏',
		group: 'feelings',
		blurb: 'For the big things and the quiet ones.',
		greeting: 'Dear {name},',
		closing: 'With real gratitude,',
		prompts: [
			p('Name exactly what they did', 'I keep thinking about the moment you '),
			p('Say what it made possible for you', 'Because of you, I was able to '),
			p('Tell them what it showed you about them', 'It reminded me how much you '),
			p('Something you didn’t say at the time', 'I don’t think I ever told you that ')
		],
		keywords: ['gratitude', 'thank you', 'thanks', 'grateful', 'appreciation', 'favour']
	},
	{
		id: 'love',
		name: 'Love letter',
		emoji: '💌',
		group: 'feelings',
		blurb: 'Say the things you feel but rarely say.',
		greeting: 'My dearest {name},',
		closing: 'All my love,',
		prompts: [
			p('A small, ordinary moment you treasure', 'It’s the little things, like when you '),
			p('When you knew', 'I think I knew the day you '),
			p('Something they do without realising', 'You probably don’t even notice how you '),
			p('What loving them has changed in you', 'Loving you has made me ')
		],
		keywords: [
			'romance',
			'partner',
			'husband',
			'wife',
			'girlfriend',
			'boyfriend',
			'crush',
			'i love you'
		]
	},
	{
		id: 'apology',
		name: 'I’m sorry',
		emoji: '🕊️',
		group: 'feelings',
		blurb: 'Own it, gently. Make things right.',
		greeting: 'Dear {name},',
		closing: 'Sincerely,',
		prompts: [
			p(
				'Name what happened, without excuses',
				'I’ve been thinking about what happened, and I want to own my part in it. I '
			),
			p('Show you understand how it felt for them', 'I can only imagine how it felt when '),
			p('Say what you’ll do differently', 'Going forward, I’m going to '),
			p(
				'Tell them why they matter, with no pressure to reply',
				'Whenever you’re ready, and only if you want to, '
			)
		],
		keywords: ['sorry', 'apologise', 'apologize', 'forgive', 'make up', 'mistake', 'regret']
	},
	{
		id: 'missyou',
		name: 'Miss you',
		emoji: '🌙',
		group: 'feelings',
		blurb: 'For when the distance feels a little louder.',
		greeting: 'Dear {name},',
		closing: 'Wishing you were here,',
		prompts: [
			p('The moment you missed them most this week', 'I missed you most the other day when '),
			p('A habit of theirs you find yourself copying', 'I caught myself doing that thing you do, '),
			p('Something you’re saving to tell them', 'I’ve been saving up a story for you: '),
			p('The first thing you’ll do together', 'When I see you, the first thing we’re doing is ')
		],
		keywords: ['missing you', 'far away', 'apart', 'distance', 'homesick']
	},
	{
		id: 'thinking',
		name: 'Thinking of you',
		emoji: '💭',
		group: 'feelings',
		blurb: 'No reason needed. Just letting them know.',
		greeting: 'Hi {name},',
		closing: 'Thinking of you,',
		prompts: [
			p('What brought them to mind today', 'Something reminded me of you today: '),
			p('Ask how they really are', 'I’ve been wondering how you’re really doing with '),
			p('A quality of theirs you admire', 'I don’t say it enough, but I admire how you '),
			p('A gentle offer, no strings', 'If you ever need a quiet ear, ')
		],
		keywords: ['hello', 'checking in', 'hi', 'how are you', 'note', 'general', 'just a note']
	},
	{
		id: 'congrats',
		name: 'Congratulations',
		emoji: '🎉',
		group: 'feelings',
		blurb: 'Cheer them on. They earned this.',
		greeting: 'Congratulations, {name}!',
		closing: 'So proud of you,',
		prompts: [
			p('The effort you saw behind it', 'I know how many late nights went into '),
			p('The moment you heard the news', 'When I heard the news, I '),
			p('What it says about them', 'This is so you, because '),
			p('What you hope comes next', 'I can’t wait to see what you do with ')
		],
		keywords: ['well done', 'achievement', 'proud', 'success', 'win', 'award', 'bravo']
	},
	{
		id: 'anniversary',
		name: 'Anniversary',
		emoji: '💞',
		group: 'feelings',
		blurb: 'Look back together, and toward what’s next.',
		greeting: 'Happy anniversary, {name}',
		closing: 'Still choosing you,',
		prompts: [
			p('A moment from this year only you two know', 'This year, my favourite us-moment was '),
			p('How they’ve surprised you', 'After all this time, you still surprise me when you '),
			p('A hard season you came through together', 'I’m proud of how we got through '),
			p('Something you want for the year ahead', 'This year, I want us to ')
		],
		keywords: ['years together', 'wedding anniversary', 'dating anniversary', 'couple', 'jubilee']
	},
	{
		id: 'getwell',
		name: 'Get well soon',
		emoji: '🌷',
		group: 'feelings',
		blurb: 'A little warmth while they rest and heal.',
		greeting: 'Dear {name},',
		closing: 'Sending gentle strength,',
		prompts: [
			p(
				'Let them off the hook from replying',
				'No need to write back, just rest. I wanted you to know '
			),
			p('Something you miss about them being around', 'Things aren’t the same without '),
			p('Offer one specific, practical help', 'I’d love to help with something real, like '),
			p('Something to look forward to', 'When you’re feeling up to it, let’s ')
		],
		keywords: ['sick', 'illness', 'surgery', 'hospital', 'recovery', 'feel better', 'injury']
	},
	{
		id: 'farewell',
		name: 'Farewell',
		emoji: '👋',
		group: 'feelings',
		blurb: 'Goodbyes are easier with the right words.',
		greeting: 'Dear {name},',
		closing: 'Until we meet again,',
		prompts: [
			p('What you’ll miss most', 'What I’ll miss most is '),
			p('A memory to take with them', 'I’ll always remember the time we '),
			p('What they taught you', 'You taught me, without even trying, '),
			p('How you’ll stay close', 'Distance won’t change this. Let’s promise to ')
		],
		keywords: ['goodbye', 'bye', 'moving away', 'leaving', 'see you', 'parting']
	},
	{
		id: 'sympathy',
		name: 'Sympathy',
		emoji: '🤍',
		group: 'feelings',
		blurb: 'Quiet comfort for a heavy time.',
		greeting: 'Dear {name},',
		closing: 'Holding you close,',
		prompts: [
			p('Simply say you’re sorry, plainly', 'I’m so deeply sorry about '),
			p('Share a memory of the person they lost', 'I remember how '),
			p('Tell them there’s no right way to feel', 'There’s no right way to feel right now, and '),
			p('Offer presence, not fixes', 'I’m here, now and in the weeks ahead, whether you need ')
		],
		keywords: [
			'condolence',
			'condolences',
			'loss',
			'grief',
			'passed away',
			'death',
			'bereavement',
			'funeral'
		]
	},

	// ───────────── heart ─────────────
	{
		id: 'friendship',
		name: 'Friendship',
		emoji: '🫶',
		group: 'heart',
		blurb: 'For the friend who just gets it.',
		greeting: 'Dear {name},',
		closing: 'Your friend, always,',
		prompts: [
			p('How you became friends', 'I still laugh about how we became friends: '),
			p('A time they showed up for you', 'I don’t think you know how much it meant when you '),
			p('An inside joke or ritual', 'Every time I see a '),
			p('What their friendship has given you', 'Being your friend has taught me ')
		],
		keywords: ['friend', 'bestie', 'best friend', 'bff', 'pal', 'buddy']
	},
	{
		id: 'justbecause',
		name: 'Just because',
		emoji: '🌼',
		group: 'heart',
		blurb: 'The best letters need no occasion at all.',
		greeting: 'Hey {name},',
		closing: 'Just because,',
		prompts: [
			p(
				'Something small that made you smile',
				'Today I saw something that made me smile and think of you: '
			),
			p('A compliment they deserve', 'I don’t say it out loud enough, but you '),
			p('Something you’ve been meaning to say', 'I’ve been meaning to tell you '),
			p('A tiny plan for soon', 'Next time we’re together, let’s ')
		],
		keywords: ['no reason', 'random', 'surprise', 'smile', 'cheer up']
	},
	{
		id: 'encouragement',
		name: 'Encouragement',
		emoji: '🌱',
		group: 'heart',
		blurb: 'A steady hand for a hard stretch.',
		greeting: 'Dear {name},',
		closing: 'Believing in you,',
		prompts: [
			p('Acknowledge how hard this is', 'I know this stretch has been hard, especially '),
			p('Remind them of something they’ve already survived', 'Remember when you got through '),
			p('What you see in them that they might not', 'What I see in you, even now, is '),
			p('Make one small step feel enough', 'You don’t have to do it all. Just ')
		],
		keywords: [
			'support',
			'you got this',
			'motivation',
			'hang in there',
			'strength',
			'courage',
			'hard time'
		]
	},
	{
		id: 'longdistance',
		name: 'Long distance',
		emoji: '✈️',
		group: 'heart',
		blurb: 'Close the miles, one line at a time.',
		greeting: 'My dear {name},',
		closing: 'Closer than it feels,',
		prompts: [
			p('What your day looked like, so they’re in it', 'Here’s my day, so you can picture it: '),
			p('Where you feel them, even far away', 'I feel close to you whenever '),
			p('The countdown', 'Only a little while until '),
			p('What you’ll do on the first day together', 'On our first day together, I want to ')
		],
		keywords: ['ldr', 'distance', 'far away', 'miles apart', 'time zones', 'abroad', 'overseas']
	},
	{
		id: 'secretadmirer',
		name: 'Secret admirer',
		emoji: '🌹',
		group: 'heart',
		blurb: 'Say it softly, without saying who.',
		greeting: 'Dear {name},',
		closing: 'Someone who notices,',
		prompts: [
			p('The first thing you noticed about them', 'The first thing I noticed about you was '),
			p('Something kind they did that nobody saw', 'I saw you, the day you '),
			p('A clue, if you want to leave one', 'Here’s a small clue: '),
			p(
				'Keep it light, no pressure',
				'No need to do anything with this. I just wanted you to know '
			)
		],
		keywords: ['crush', 'anonymous', 'admirer', 'like you', 'secret']
	},
	{
		id: 'heartbreak',
		name: 'Heartbreak',
		emoji: '🩹',
		group: 'heart',
		blurb: 'For a heart that’s hurting right now.',
		greeting: 'Dear {name},',
		closing: 'Here with you,',
		prompts: [
			p(
				'Name the hurt without minimising it',
				'I know this hurts, and it makes sense that it does. '
			),
			p('Remind them they aren’t alone in it', 'You don’t have to carry this by yourself. '),
			p('Something true about their worth', 'None of this changes how '),
			p('A gentle, low-effort offer', 'Whenever you want company, even quiet company, ')
		],
		keywords: ['breakup', 'break up', 'divorce', 'broken heart', 'split', 'ended', 'separation']
	},
	{
		id: 'newpet',
		name: 'New pet',
		emoji: '🐾',
		group: 'heart',
		blurb: 'Welcome the newest, furriest family member.',
		greeting: 'Dear {name},',
		closing: 'With paws and love,',
		prompts: [
			p('Ask about their first days together', 'I want to hear everything about '),
			p('What kind of pet parent they’ll be', 'Honestly, that little one is lucky, because you '),
			p('Something you can’t wait to see', 'I can’t wait to meet them and '),
			p('A wish for the years ahead', 'Here’s to many years of ')
		],
		keywords: ['puppy', 'kitten', 'dog', 'cat', 'adoption', 'adopted', 'rescue', 'pet']
	},
	{
		id: 'petloss',
		name: 'Pet loss',
		emoji: '🕯️',
		group: 'heart',
		blurb: 'They were family. The grief is real.',
		greeting: 'Dear {name},',
		closing: 'Thinking of you both,',
		prompts: [
			p('Say their name, and that you’re sorry', 'I’m so sorry about '),
			p('A memory of the pet, however small', 'I’ll always remember how they '),
			p('Honour the love they gave', 'They were so loved, and you gave them '),
			p(
				'Make room for the grief',
				'However you’re feeling is okay. If you want to talk about them, '
			)
		],
		keywords: ['pet died', 'dog died', 'cat died', 'rainbow bridge', 'loss of pet', 'put down']
	},
	{
		id: 'remembrance',
		name: 'In remembrance',
		emoji: '🌾',
		group: 'heart',
		blurb: 'Honour someone gone, and the love that stays.',
		greeting: 'Dear {name},',
		closing: 'Remembering with you,',
		prompts: [
			p('Name the person you’re remembering', 'Today I’m remembering '),
			p('A detail about them you still carry', 'I still think of them whenever '),
			p('What they gave to the people around them', 'They had a way of '),
			p('Let the reader know they’re not alone today', 'On days like this, I’m here, and ')
		],
		keywords: [
			'memorial',
			'anniversary of death',
			'death anniversary',
			'in memory',
			'tribute',
			'loss',
			'grief'
		]
	},
	{
		id: 'invitation',
		name: 'Invitation',
		emoji: '✉️',
		group: 'heart',
		blurb: 'Ask them to be there, warmly.',
		greeting: 'Dear {name},',
		closing: 'Hope to see you there,',
		prompts: [
			p('What you’re inviting them to', 'I’d love for you to join us for '),
			p('When and where', 'It’s on '),
			p(
				'Why it wouldn’t be the same without them',
				'It honestly wouldn’t feel right without you, because '
			),
			p('Anything they should know or bring', 'All you need to bring is ')
		],
		keywords: ['invite', 'party', 'rsvp', 'gathering', 'dinner', 'event', 'save the date']
	},

	// ───────────── milestones ─────────────
	{
		id: 'wedding',
		name: 'Wedding',
		emoji: '💍',
		group: 'milestones',
		blurb: 'Two lives, one beautiful beginning.',
		greeting: 'Dear {name},',
		closing: 'With joy for you both,',
		prompts: [
			p('What you see in them as a couple', 'What I love about the two of you is '),
			p('A moment you knew they were right together', 'I knew it was real when I saw '),
			p('A wish for their marriage', 'I hope your marriage is full of '),
			p('Advice, lightly given', 'If I may offer one small thing: ')
		],
		keywords: ['marriage', 'married', 'bride', 'groom', 'newlyweds', 'shaadi', 'nikah', 'big day']
	},
	{
		id: 'graduation',
		name: 'Graduation',
		emoji: '🎓',
		group: 'milestones',
		blurb: 'All that work. Look how far they’ve come.',
		greeting: 'Congratulations, {name}!',
		closing: 'So proud of you,',
		prompts: [
			p('The effort you watched them put in', 'I watched you work so hard, especially when '),
			p('Who they’ve become along the way', 'You walked in as one person and you’re walking out '),
			p('What you hope for the next chapter', 'Wherever you go next, I hope '),
			p('A reminder for the wobbly days', 'On the days it feels uncertain, remember ')
		],
		keywords: [
			'graduate',
			'degree',
			'convocation',
			'diploma',
			'school',
			'college',
			'university',
			'grad'
		]
	},
	{
		id: 'newbaby',
		name: 'New baby',
		emoji: '👶',
		group: 'milestones',
		blurb: 'A whole new person to love.',
		greeting: 'Dear {name},',
		closing: 'Love to your growing family,',
		prompts: [
			p('Your joy at the news', 'When I heard the little one had arrived, I '),
			p('What kind of parent you know they’ll be', 'That baby is so lucky, because you '),
			p('Offer real, practical help', 'When you need a hand, I can '),
			p('A wish for the little one', 'Little one, I hope you grow up ')
		],
		keywords: ['baby', 'birth', 'newborn', 'born', 'parents', 'son', 'daughter', 'welcome baby']
	},
	{
		id: 'engagement',
		name: 'Engagement',
		emoji: '💎',
		group: 'milestones',
		blurb: 'They said yes. Celebrate the beginning.',
		greeting: 'Congratulations, {name}!',
		closing: 'With love and excitement,',
		prompts: [
			p('Your reaction to the news', 'When I heard, I '),
			p('What you’ve noticed about them together', 'I’ve always noticed how the two of you '),
			p('A wish for the road to the wedding', 'As you plan, I hope you take time to '),
			p('What you can’t wait for', 'I can’t wait to ')
		],
		keywords: ['engaged', 'ring', 'fiance', 'fiancee', 'she said yes', 'he said yes', 'roka']
	},
	{
		id: 'proposal',
		name: 'Proposal',
		emoji: '💫',
		group: 'milestones',
		blurb: 'The question, asked with your whole heart.',
		greeting: 'My love, {name},',
		closing: 'Yours, if you’ll have me,',
		prompts: [
			p('The moment you knew', 'I knew I wanted forever with you when '),
			p('What a life with them looks like to you', 'When I picture our life, I see '),
			p('A promise you want to make', 'I promise to always '),
			p('Lead up to the question', 'So here it is, the question I’ve been holding: ')
		],
		keywords: ['marry me', 'propose', 'will you marry me', 'ask', 'popping the question']
	},
	{
		id: 'goodluck',
		name: 'Good luck',
		emoji: '🍀',
		group: 'milestones',
		blurb: 'Send them off with your faith in their pocket.',
		greeting: 'Good luck, {name}!',
		closing: 'Rooting for you,',
		prompts: [
			p('Name the big thing ahead', 'I know '),
			p('Remind them why they’re ready', 'You’re more ready than you think, because '),
			p('Take the pressure off', 'Whatever happens, '),
			p('Plan something for after', 'Afterwards, let’s ')
		],
		keywords: [
			'best of luck',
			'interview',
			'audition',
			'competition',
			'match',
			'big day',
			'fingers crossed'
		]
	},
	{
		id: 'exams',
		name: 'Exams',
		emoji: '📚',
		group: 'milestones',
		blurb: 'Calm words before the big test.',
		greeting: 'Dear {name},',
		closing: 'You’ve got this,',
		prompts: [
			p('Acknowledge all the studying', 'I’ve seen how hard you’ve been working on '),
			p('Take the edge off the nerves', 'Feeling nervous just means it matters to you. '),
			p('Remind them they’re more than a score', 'Whatever the result, you are still '),
			p('A treat waiting at the end', 'When it’s all over, we’re going to ')
		],
		keywords: ['exam', 'test', 'boards', 'finals', 'results', 'study', 'entrance', 'sat']
	},
	{
		id: 'babyshower',
		name: 'Baby shower',
		emoji: '🍼',
		group: 'milestones',
		blurb: 'Showering the parents-to-be with love.',
		greeting: 'Dear {name},',
		closing: 'Can’t wait to meet them,',
		prompts: [
			p('Your excitement for them', 'I’m so excited for you, especially '),
			p(
				'A strength they’ll bring to parenthood',
				'One thing I know you’ll bring to this little one is '
			),
			p('A wish for the baby', 'I hope this little one inherits your '),
			p(
				'Gentle encouragement for the months ahead',
				'In the tired, wonderful months ahead, remember '
			)
		],
		keywords: [
			'expecting',
			'pregnant',
			'pregnancy',
			'mom to be',
			'dad to be',
			'godh bharai',
			'seemantham'
		]
	},
	{
		id: 'bonvoyage',
		name: 'Bon voyage',
		emoji: '🧳',
		group: 'milestones',
		blurb: 'Safe travels, and come back with stories.',
		greeting: 'Bon voyage, {name}!',
		closing: 'Safe travels,',
		prompts: [
			p('Where they’re headed and why it’s exciting', 'I can’t believe you’re finally going to '),
			p('Something you hope they experience', 'I hope you find yourself '),
			p('A request for when they’re there', 'Promise me you’ll '),
			p('What will be waiting when they’re back', 'When you’re home, ')
		],
		keywords: [
			'travel',
			'trip',
			'journey',
			'vacation',
			'holiday trip',
			'moving abroad',
			'gap year',
			'safe travels'
		]
	},
	{
		id: 'milestone',
		name: 'Milestone',
		emoji: '🌄',
		group: 'milestones',
		blurb: 'Honour a quiet, hard-won day.',
		greeting: 'Dear {name},',
		closing: 'Proud to walk beside you,',
		prompts: [
			p('Name the milestone, gently', 'Today marks '),
			p(
				'Acknowledge the daily effort behind it',
				'I know this was built one hard day at a time, and '
			),
			p('What you’ve seen change in them', 'I’ve noticed you '),
			p('Steady support for tomorrow', 'Whatever tomorrow asks of you, I’m here, ')
		],
		keywords: [
			'sobriety',
			'sober',
			'recovery',
			'clean',
			'chip',
			'remission',
			'cancer free',
			'one year',
			'achievement'
		]
	},

	// ───────────── work ─────────────
	{
		id: 'newhome',
		name: 'New home',
		emoji: '🏡',
		group: 'work',
		blurb: 'Keys in hand. Here’s to the life inside.',
		greeting: 'Dear {name},',
		closing: 'Here’s to your new home,',
		prompts: [
			p('What you picture happening there', 'I can already picture '),
			p('Acknowledge the move itself', 'I know moving is exhausting, and '),
			p('A wish for the home', 'I hope these walls hold '),
			p('Invite yourself over, kindly', 'Once you’re settled, I’d love to ')
		],
		keywords: [
			'housewarming',
			'moving',
			'moved',
			'apartment',
			'flat',
			'house',
			'griha pravesh',
			'keys'
		]
	},
	{
		id: 'newjob',
		name: 'New job',
		emoji: '💼',
		group: 'work',
		blurb: 'A fresh start. They’re ready for it.',
		greeting: 'Congratulations, {name}!',
		closing: 'Cheering you on,',
		prompts: [
			p('What this role says about them', 'They’re lucky to have you, because '),
			p('Remember the road to get here', 'I remember when you were still '),
			p('Calm the first-day nerves', 'On your first day, remember '),
			p('Something to celebrate together', 'After your first week, let’s ')
		],
		keywords: ['job', 'hired', 'offer', 'career', 'role', 'position', 'first day', 'work']
	},
	{
		id: 'coworker',
		name: 'Coworker',
		emoji: '🤝',
		group: 'work',
		blurb: 'For the colleague who makes work better.',
		greeting: 'Hi {name},',
		closing: 'With thanks,',
		prompts: [
			p('Something specific they did at work', 'I really noticed when you '),
			p('What they’re like to work with', 'Working with you is easier because '),
			p('A small moment that made a long day better', 'I still smile about the day '),
			p('What you’ve learned from them', 'I’ve picked up so much from you, like ')
		],
		keywords: [
			'colleague',
			'team',
			'teammate',
			'boss',
			'manager',
			'office',
			'kudos',
			'appreciation'
		]
	},
	{
		id: 'teacher',
		name: 'Teacher',
		emoji: '🍎',
		group: 'work',
		blurb: 'For the one who changed how you see things.',
		greeting: 'Dear {name},',
		closing: 'With gratitude,',
		prompts: [
			p('A lesson that stuck with you', 'Something you taught me that I still use is '),
			p('A moment they believed in you', 'I’ll never forget when you told me '),
			p('How they made the room feel', 'In your class, I always felt '),
			p('What you’re doing now because of them', 'Because of you, I ')
		],
		keywords: [
			'teachers day',
			'mentor',
			'professor',
			'tutor',
			'coach',
			'guru',
			'educator',
			'school'
		]
	},
	{
		id: 'promotion',
		name: 'Promotion',
		emoji: '📈',
		group: 'work',
		blurb: 'They worked for this. Say you noticed.',
		greeting: 'Congratulations, {name}!',
		closing: 'Proud of you,',
		prompts: [
			p('What they did that earned it', 'Nobody earned this more. I saw how you '),
			p('A quality that will make them great at it', 'You’ll be brilliant at this, because '),
			p('A wish for the new role', 'In this new role, I hope '),
			p('A celebration plan', 'This calls for ')
		],
		keywords: ['promoted', 'raise', 'new title', 'step up', 'career', 'manager', 'lead']
	},
	{
		id: 'retirement',
		name: 'Retirement',
		emoji: '🌅',
		group: 'work',
		blurb: 'A life’s work, honoured. The next chapter begins.',
		greeting: 'Dear {name},',
		closing: 'Enjoy every moment,',
		prompts: [
			p('The mark they left on the work', 'The work won’t be the same without '),
			p('A story about them people will retell', 'People will be telling the story of when you '),
			p('What they taught you', 'What I learned from you, more than anything, is '),
			p('A wish for this unhurried chapter', 'I hope your days are now full of ')
		],
		keywords: ['retire', 'retired', 'pension', 'last day', 'next chapter', 'farewell work']
	},
	{
		id: 'leavingjob',
		name: 'Leaving job',
		emoji: '📦',
		group: 'work',
		blurb: 'Send off a colleague with heart.',
		greeting: 'Dear {name},',
		closing: 'Stay in touch,',
		prompts: [
			p('What it was like working with them', 'Working with you meant '),
			p('A favourite work memory', 'I’ll always laugh about the time '),
			p('What the team will miss', 'The team is going to miss how you '),
			p('A wish for where they’re going', 'Wherever you’re headed, they’re lucky, because ')
		],
		keywords: [
			'leaving',
			'last day',
			'moving on',
			'resign',
			'resignation',
			'farewell colleague',
			'goodbye work'
		]
	},
	{
		id: 'welcome',
		name: 'Welcome',
		emoji: '🚪',
		group: 'work',
		blurb: 'Help someone new feel at home.',
		greeting: 'Welcome, {name}!',
		closing: 'Glad you’re here,',
		prompts: [
			p('Why you’re glad they’re here', 'We’re so glad you’re here, because '),
			p('A tip you wish you’d had on day one', 'A little tip from me: '),
			p('An offer to help', 'If you ever need anything, even something small, '),
			p('A plan to connect', 'Let’s grab ')
		],
		keywords: [
			'welcome aboard',
			'new member',
			'new neighbour',
			'onboarding',
			'new team',
			'new student'
		]
	},
	{
		id: 'welcomeback',
		name: 'Welcome back',
		emoji: '🌤️',
		group: 'work',
		blurb: 'They’re back. Let them feel it.',
		greeting: 'Welcome back, {name}!',
		closing: 'So good to have you back,',
		prompts: [
			p('What wasn’t the same without them', 'Things just weren’t the same without '),
			p('Ease them back in gently', 'No rush to catch up on everything. '),
			p('Something you saved to tell them', 'I’ve been saving this for you: '),
			p('A small welcome-back plan', 'To celebrate, let’s ')
		],
		keywords: [
			'return',
			'back to work',
			'parental leave',
			'maternity leave',
			'homecoming',
			'returning'
		]
	},
	{
		id: 'newbusiness',
		name: 'New business',
		emoji: '🚀',
		group: 'work',
		blurb: 'A dream, launched. Back them all the way.',
		greeting: 'Congratulations, {name}!',
		closing: 'Your biggest fan,',
		prompts: [
			p('The courage it took to start', 'It takes real courage to '),
			p('When you first heard about the idea', 'I remember when this was just an idea, and '),
			p('Something you believe they’ll do well', 'I know you’ll do this well, because '),
			p('Offer something real', 'Count me in for ')
		],
		keywords: [
			'startup',
			'launch',
			'shop',
			'store',
			'opening',
			'grand opening',
			'founder',
			'small business'
		]
	},

	// ───────────── festivals ─────────────
	{
		id: 'christmas',
		name: 'Christmas',
		emoji: '🎄',
		group: 'festivals',
		blurb: 'Warmth, light, and the people who matter.',
		greeting: 'Merry Christmas, {name}!',
		closing: 'With love at Christmas,',
		prompts: [
			p('A Christmas memory with them', 'One Christmas I’ll always remember is '),
			p('A tradition you love sharing', 'My favourite part of Christmas with you is '),
			p('What you’re grateful for this year', 'This year, I’m especially thankful for '),
			p('A wish for their new year', 'As the year turns, I hope ')
		],
		keywords: ['xmas', 'merry christmas', 'santa', 'december', 'festive', 'noel'],
		dates: { 2026: '2026-12-25', 2027: '2027-12-25', 2028: '2028-12-25' }
	},
	{
		id: 'newyear',
		name: 'New Year',
		emoji: '🎆',
		group: 'festivals',
		blurb: 'Fresh pages. Carry the good ones forward.',
		greeting: 'Happy New Year, {name}!',
		closing: 'Here’s to the year ahead,',
		prompts: [
			p('A moment from the past year with them', 'Looking back on this year, I loved '),
			p('Something they did that you admired', 'This year I watched you '),
			p('What you want to do together next year', 'This coming year, let’s '),
			p('A wish that isn’t a resolution', 'My only wish for you this year is ')
		],
		keywords: ['nye', 'new years eve', 'resolution', 'january', 'countdown'],
		dates: { 2026: '2026-01-01', 2027: '2027-01-01', 2028: '2028-01-01' }
	},
	{
		id: 'diwali',
		name: 'Diwali',
		emoji: '🪔',
		group: 'festivals',
		blurb: 'May every diya bring light to their home.',
		greeting: 'Happy Diwali, {name}!',
		closing: 'With light and love,',
		prompts: [
			p('A Diwali memory, rangoli, sweets or crackers', 'I still remember the Diwali when '),
			p('Light over darkness, in their life', 'This year I hope the light finds its way into '),
			p('Missing the celebration together', 'Lighting the diyas this year, I thought of '),
			p('A wish for prosperity and peace at home', 'May Lakshmi Maa bless your home with ')
		],
		keywords: [
			'deepavali',
			'festival of lights',
			'diya',
			'lakshmi puja',
			'rangoli',
			'dhanteras',
			'bandi chhor divas'
		],
		dates: { 2026: '2026-11-08', 2027: '2027-10-29', 2028: '2028-10-17' }
	},
	{
		id: 'valentines',
		name: 'Valentine’s Day',
		emoji: '❤️',
		group: 'festivals',
		blurb: 'Skip the clichés. Say the real thing.',
		greeting: 'Happy Valentine’s, {name}',
		closing: 'Yours,',
		prompts: [
			p('Something only they do', 'Nobody else '),
			p('A moment you fell a little more', 'I fell for you a little more when '),
			p('What you love about your everyday together', 'My favourite ordinary thing about us is '),
			p('A promise for the year', 'This year I promise to ')
		],
		keywords: ['valentine', 'valentines day', 'february 14', 'be mine', 'romance', 'love'],
		dates: { 2026: '2026-02-14', 2027: '2027-02-14', 2028: '2028-02-14' }
	},
	{
		id: 'eid',
		name: 'Eid',
		emoji: '🌙',
		group: 'festivals',
		blurb: 'Eid Mubarak: blessings, sweetness, and family.',
		greeting: 'Eid Mubarak, {name}!',
		closing: 'With duas and love,',
		prompts: [
			p('A memory of Eid morning, prayers, food, family', 'I always think of Eid mornings when '),
			p(
				'Honour the month or the sacrifice behind it',
				'After everything this season asked of you, '
			),
			p('Who you’re keeping in your duas', 'I’m keeping you in my duas, especially for '),
			p('A wish for barakah in the year ahead', 'May Allah bless you and your family with ')
		],
		keywords: [
			'eid mubarak',
			'eid al-fitr',
			'eid ul fitr',
			// Also covers Eid al-Adha (~70 days after Fitr): 2026-05-27, 2027-05-16, 2028-05-05, approximate
			'eid al-adha',
			'eid ul adha',
			'bakrid',
			'bakri eid',
			'qurbani',
			'chand raat',
			'muslim'
		],
		// Eid al-Fitr dates. All depend on moon sighting.
		dates: {
			2026: '2026-03-20' /* approximate */,
			2027: '2027-03-09' /* approximate */,
			2028: '2028-02-26' /* approximate */
		}
	},
	{
		id: 'mothersday',
		name: 'Mother’s Day',
		emoji: '💐',
		group: 'festivals',
		blurb: 'For the one who gave so much, quietly.',
		greeting: 'Happy Mother’s Day, {name}',
		closing: 'With all my love,',
		prompts: [
			p(
				'Something she did you only understand now',
				'I only realise now how much it took for you to '
			),
			p('A small habit of hers you carry', 'I catch myself doing your thing of '),
			p('A specific memory from childhood', 'I still remember when you '),
			p('What you want her to know today', 'If you remember one thing today, let it be ')
		],
		keywords: ['mom', 'mum', 'mother', 'ammi', 'amma', 'maa', 'mama', 'mothering sunday'],
		dates: { 2026: '2026-05-10', 2027: '2027-05-09', 2028: '2028-05-14' }
	},
	{
		id: 'fathersday',
		name: 'Father’s Day',
		emoji: '👔',
		group: 'festivals',
		blurb: 'Say what usually goes unsaid.',
		greeting: 'Happy Father’s Day, {name}',
		closing: 'With love and respect,',
		prompts: [
			p('Something he taught you without words', 'You taught me, without ever saying it, '),
			p('A memory of the two of you', 'I think a lot about the time we '),
			p('A sacrifice you see now', 'I see now what you gave up so that '),
			p('Tell him plainly what he means', 'I don’t say it often, but ')
		],
		keywords: ['dad', 'father', 'papa', 'abba', 'appa', 'pop', 'daddy'],
		dates: { 2026: '2026-06-21', 2027: '2027-06-20', 2028: '2028-06-18' }
	},
	{
		id: 'holi',
		name: 'Holi',
		emoji: '🎨',
		group: 'festivals',
		blurb: 'Colour, laughter, and fresh starts.',
		greeting: 'Happy Holi, {name}!',
		closing: 'With every colour,',
		prompts: [
			p('A Holi memory, gulal, water balloons, gujiya', 'I’ll never forget the Holi when '),
			p('The colour they bring to your life', 'You bring so much colour to my life, especially '),
			p('Letting old grudges wash away', 'Holi is for fresh starts, so '),
			p('Celebrating together, near or far', 'Next Holi, let’s ')
		],
		keywords: [
			'festival of colours',
			'festival of colors',
			'rang',
			'gulal',
			'holika dahan',
			'dhulandi',
			'phagwah'
		],
		dates: { 2026: '2026-03-04', 2027: '2027-03-22', 2028: '2028-03-11' }
	},
	{
		id: 'lunarnewyear',
		name: 'Lunar New Year',
		emoji: '🧧',
		group: 'festivals',
		blurb: 'Luck, reunion, and a sweet year ahead.',
		greeting: 'Happy Lunar New Year, {name}!',
		closing: 'Wishing you luck and joy,',
		prompts: [
			p('A reunion dinner or family memory', 'I always think of the New Year dinner when '),
			p('Sweep away the old year', 'As we sweep out the old year, I hope you leave behind '),
			p('A wish for health, luck and abundance', 'This year, I wish you '),
			p('Something you look forward to sharing', 'This year, I’d love for us to ')
		],
		keywords: [
			'chinese new year',
			'spring festival',
			'tet',
			'seollal',
			'losar',
			'red envelope',
			'hongbao',
			'gong hei fat choy',
			'xin nian kuai le'
		],
		dates: { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26' }
	},
	{
		id: 'ramadan',
		name: 'Ramadan',
		emoji: '🕌',
		group: 'festivals',
		blurb: 'Ramadan Kareem: peace for the blessed month.',
		greeting: 'Ramadan Mubarak, {name}',
		closing: 'With duas for you,',
		prompts: [
			p('A wish for an easy, meaningful fast', 'I hope your fasts feel light and '),
			p('A memory of iftar or suhoor together', 'I still think of the iftar when '),
			p('Something you’re reflecting on this month', 'This month I’ve been reflecting on '),
			p('Keep them in your prayers', 'I’ll be keeping you in my duas, especially for ')
		],
		keywords: [
			'ramzan',
			'ramadan kareem',
			'ramadan mubarak',
			'fasting',
			'iftar',
			'suhoor',
			'sehri',
			'muslim'
		],
		// First day of fasting. Depends on moon sighting.
		dates: {
			2026: '2026-02-18' /* approximate */,
			2027: '2027-02-08' /* approximate */,
			2028: '2028-01-28' /* approximate */
		}
	},
	{
		id: 'rakhi',
		name: 'Raksha Bandhan',
		emoji: '🧵',
		group: 'festivals',
		blurb: 'A thread of love between siblings.',
		greeting: 'Happy Rakhi, {name}!',
		closing: 'Your sibling, always,',
		prompts: [
			p('A childhood memory, fights included', 'I still laugh about the time we '),
			p('A time they had your back', 'I never told you how much it meant when you '),
			p('What the thread means to you', 'This thread means '),
			p('A promise for the years ahead', 'Whatever comes, I promise to ')
		],
		keywords: [
			'raksha bandhan',
			'rakhi',
			'brother',
			'sister',
			'sibling',
			'bhai',
			'behen',
			'rakshabandhan'
		],
		dates: { 2026: '2026-08-28', 2027: '2027-08-17', 2028: '2028-08-05' }
	},
	{
		id: 'thanksgiving',
		name: 'Thanksgiving',
		emoji: '🦃',
		group: 'festivals',
		blurb: 'Gratitude, said out loud for once.',
		greeting: 'Happy Thanksgiving, {name}',
		closing: 'Grateful for you,',
		prompts: [
			p('The thing about them you’re thankful for', 'This year, I’m thankful for you because '),
			p('A Thanksgiving table memory', 'I always think of the Thanksgiving when '),
			p('Someone you’re missing at the table', 'There’s a seat I’m thinking of this year: '),
			p('Something this year taught you', 'This year taught me ')
		],
		keywords: ['thankful', 'gratitude', 'turkey', 'november', 'friendsgiving'],
		dates: { 2026: '2026-11-26', 2027: '2027-11-25', 2028: '2028-11-23' }
	},
	{
		id: 'easter',
		name: 'Easter',
		emoji: '🐣',
		group: 'festivals',
		blurb: 'New life, new hope, and spring light.',
		greeting: 'Happy Easter, {name}!',
		closing: 'With Easter blessings,',
		prompts: [
			p('A spring or Easter memory', 'I’m remembering the Easter when '),
			p('Hope for something in their life', 'This Easter I’m hoping with you for '),
			p('Something renewed this year', 'Something that feels new in me this year is '),
			p('A blessing for them', 'May this season bring you ')
		],
		keywords: ['he is risen', 'resurrection', 'spring', 'easter sunday', 'egg hunt'],
		dates: { 2026: '2026-04-05', 2027: '2027-03-28', 2028: '2028-04-16' }
	},
	{
		id: 'hanukkah',
		name: 'Hanukkah',
		emoji: '🕎',
		group: 'festivals',
		blurb: 'Eight nights of light and togetherness.',
		greeting: 'Happy Hanukkah, {name}!',
		closing: 'Light for all eight nights,',
		prompts: [
			p('A memory of lighting the menorah', 'I think of the night we lit the candles and '),
			p('A light they bring to your life', 'You bring light into my life every time you '),
			p('Latkes, dreidels and the small joys', 'My favourite Hanukkah moment is always '),
			p('A wish for the eight nights', 'Over these eight nights, I hope ')
		],
		keywords: ['chanukah', 'chanukkah', 'festival of lights', 'menorah', 'jewish', 'chag sameach'],
		// First candle is lit the evening before the first full day.
		dates: { 2026: '2026-12-04', 2027: '2027-12-24', 2028: '2028-12-12' }
	},
	{
		id: 'navratri',
		name: 'Navratri',
		emoji: '🔱',
		group: 'festivals',
		blurb: 'Nine nights of devotion, dance and Durga.',
		greeting: 'Happy Navratri, {name}!',
		closing: 'With Maa’s blessings,',
		prompts: [
			p('A garba, pandal or puja memory', 'I still remember the Navratri when '),
			p('The strength of the Goddess, in them', 'Like Maa Durga, you '),
			p('Good over evil, in your year', 'This Dussehra, I hope you leave behind '),
			p('A blessing for the nine nights', 'May these nine nights bring you ')
		],
		keywords: [
			'durga puja',
			'dussehra',
			'dasara',
			'vijayadashami',
			'garba',
			'dandiya',
			'pujo',
			'golu',
			'sharad navratri'
		],
		// First day of Sharad Navratri (Ghatasthapana); Dussehra follows nine nights later.
		dates: { 2026: '2026-10-11', 2027: '2027-09-30', 2028: '2028-09-19' }
	},
	{
		id: 'halloween',
		name: 'Halloween',
		emoji: '🎃',
		group: 'festivals',
		blurb: 'A little spooky, a lot of fun.',
		greeting: 'Happy Halloween, {name}!',
		closing: 'Spookily yours,',
		prompts: [
			p(
				'The best costume you’ve seen them in',
				'I’ll never forget your costume the year you were '
			),
			p('A spooky memory together', 'Remember the night we '),
			p(
				'Something that scares you (that they make better)',
				'The scariest thing about this year was '
			),
			p('A plan for the night', 'This Halloween, let’s ')
		],
		keywords: ['spooky', 'costume', 'trick or treat', 'october', 'pumpkin', 'boo'],
		dates: { 2026: '2026-10-31', 2027: '2027-10-31', 2028: '2028-10-31' }
	},
	{
		id: 'pongal',
		name: 'Pongal & Sankranti',
		emoji: '🌾',
		group: 'festivals',
		blurb: 'Harvest, sunshine, and a sweet overflowing pot.',
		greeting: 'Happy Pongal, {name}!',
		closing: 'With harvest blessings,',
		prompts: [
			p('A harvest-festival memory, kolam, kites, bonfire', 'I still remember the year we '),
			p('Something in your life that’s finally ripening', 'This season I’m grateful that '),
			p('Gratitude for family and the people who feed us', 'I’m thankful this harvest for '),
			p(
				'A wish for abundance, like the overflowing pot',
				'Like the pongal pot, may your year overflow with '
			)
		],
		keywords: [
			'makar sankranti',
			'sankranti',
			'thai pongal',
			'lohri',
			'onam',
			'bihu',
			'uttarayan',
			'kite festival',
			'harvest festival'
		],
		dates: { 2026: '2026-01-14', 2027: '2027-01-15', 2028: '2028-01-15' }
	},
	{
		id: 'ganesh',
		name: 'Ganesh Chaturthi',
		emoji: '🐘',
		group: 'festivals',
		blurb: 'May Bappa clear every obstacle in their way.',
		greeting: 'Happy Ganesh Chaturthi, {name}!',
		closing: 'Ganpati Bappa Morya!',
		prompts: [
			p('A memory of bringing Bappa home', 'I still remember the year Bappa came home and '),
			p('An obstacle you hope clears for them', 'This year, may Bappa clear the way for '),
			p('Modaks and the sweet things', 'My favourite part of the festival with you is '),
			p('A blessing for a new beginning', 'As you begin something new, may ')
		],
		keywords: ['ganesh', 'ganpati', 'ganapati', 'vinayaka chaturthi', 'bappa', 'modak', 'visarjan'],
		dates: { 2026: '2026-09-14', 2027: '2027-09-04', 2028: '2028-08-23' }
	},
	{
		id: 'holiday',
		name: 'Happy holidays',
		emoji: '❄️',
		group: 'festivals',
		blurb: 'Season’s greetings, whatever you celebrate.',
		greeting: 'Happy holidays, {name}!',
		closing: 'Warmest wishes,',
		prompts: [
			p('A favourite moment from this season', 'My favourite moment this season was '),
			p('What you’re grateful for in them', 'This year I’m grateful for how you '),
			p('A tradition you share or miss', 'I always think of you when '),
			p('A wish for the year ahead', 'In the year ahead, I hope ')
		],
		keywords: [
			'seasons greetings',
			'happy holidays',
			'season',
			'winter',
			'festive',
			'year end',
			'vacation'
		]
	}
];

export const OCCASIONS: Record<string, Occasion> = Object.fromEntries(
	OCCASION_LIST.map((o) => [o.id, o])
);

export function isOccasion(id: unknown): id is string {
	return typeof id === 'string' && Object.prototype.hasOwnProperty.call(OCCASIONS, id);
}

export function getOccasion(id: string | null | undefined): Occasion {
	return isOccasion(id) ? OCCASIONS[id] : OCCASIONS.thinking;
}

const DAY = 86_400_000;
const isoDay = (iso: string) => {
	const [y, m, d] = iso.split('-').map(Number);
	return Date.UTC(y, m - 1, d);
};

/** The next festivals on or after `now`'s local calendar day, soonest first, one entry per festival. */
export function upcomingFestivals(
	now: Date,
	count = 3
): { occasion: Occasion; date: string; daysAway: number }[] {
	const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
	const out: { occasion: Occasion; date: string; daysAway: number }[] = [];
	for (const occasion of OCCASION_LIST) {
		if (!occasion.dates) continue;
		const next = Object.values(occasion.dates)
			.filter((d) => isoDay(d) >= today)
			.sort()[0];
		if (next)
			out.push({ occasion, date: next, daysAway: Math.round((isoDay(next) - today) / DAY) });
	}
	return out.sort((a, b) => a.daysAway - b.daysAway).slice(0, count);
}
