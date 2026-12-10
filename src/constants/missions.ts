import type { Lang } from '@/i18n/strings';
import { MISSIONS_ZH, REVERSED_ZH } from '@/i18n/missions-zh';
import type { WeatherKind } from '@/lib/weather';

/** One small, offline mission per weather version. "neutral" works anywhere, any weather. */
type MissionSet = Record<WeatherKind, string>;

/** Hand-written missions for the 22 Major Arcana, keyed by API id (ar00–ar21). */
export const MAJOR_MISSIONS: Record<string, MissionSet> = {
  ar00: {
    outdoor: 'Walk a route you have never taken on campus and photograph one thing you find.',
    indoor: 'Order or make a drink you have never tried before.',
    night: 'Step outside for two minutes and look for the brightest light in the sky.',
    neutral: 'Say yes to one small thing you would normally skip today.',
  },
  ar01: {
    outdoor: 'Make a tiny sculpture from three things you find outside.',
    indoor: 'Fix one small broken or annoying thing in your room.',
    night: 'Write tomorrow\'s to-do list using only three items.',
    neutral: 'Use a skill you already have to help someone today.',
  },
  ar02: {
    outdoor: 'Sit somewhere quiet outdoors for five minutes without your phone.',
    indoor: 'Write down a gut feeling you have been ignoring.',
    night: 'Before sleep, write one sentence about a dream you want to have.',
    neutral: 'Spend ten minutes in silence and notice what you think about.',
  },
  ar03: {
    outdoor: 'Find a plant or tree that looks happy and take its portrait.',
    indoor: 'Cook or assemble a snack that feels a little fancy.',
    night: 'Make your bed extra cozy before you get in it.',
    neutral: 'Water a plant, or buy one small green thing.',
  },
  ar04: {
    outdoor: 'Walk to class or work five minutes early and arrive calm.',
    indoor: 'Organize one drawer, shelf, or folder completely.',
    night: 'Lay out everything you need for tomorrow morning.',
    neutral: 'Make a plan for one task and finish it on schedule.',
  },
  ar05: {
    outdoor: 'Visit a campus spot with history and read its plaque or sign.',
    indoor: 'Ask a professor, TA, or older friend for one piece of advice.',
    night: 'Read five pages of a book someone recommended to you.',
    neutral: 'Learn one tradition from a friend\'s family or culture.',
  },
  ar06: {
    outdoor: 'Take a walk with a friend and let them choose the direction.',
    indoor: 'Send a message telling someone what you appreciate about them.',
    night: 'Call or voice-message someone you miss.',
    neutral: 'Make one choice today based on what you actually want.',
  },
  ar07: {
    outdoor: 'Walk or bike somewhere a little farther than usual.',
    indoor: 'Pick the task you keep postponing and do 15 minutes of it.',
    night: 'Finish one thing you started today before bed.',
    neutral: 'Set a 20-minute timer and push through one hard task.',
  },
  ar08: {
    outdoor: 'Hold a gentle stretch outside for one full minute.',
    indoor: 'Do one thing that makes you a little nervous, kindly.',
    night: 'Write three things you handled well this week.',
    neutral: 'Be patient with someone who is annoying you today.',
  },
  ar09: {
    outdoor: 'Take a solo walk and find a spot nobody else is sitting in.',
    indoor: 'Find a quiet corner of the library and journal for ten minutes.',
    night: 'Turn off screens 30 minutes before bed and just think.',
    neutral: 'Spend 20 minutes doing something alone that you enjoy.',
  },
  ar10: {
    outdoor: 'Flip a coin at each corner to decide which way you walk.',
    indoor: 'Pick a random book from a shelf and read the first page.',
    night: 'Let a random playlist choose your bedtime song.',
    neutral: 'Change one part of your usual routine today.',
  },
  ar11: {
    outdoor: 'Pick up three pieces of litter you pass on your walk.',
    indoor: 'Return something you borrowed or pay back a small debt.',
    night: 'Write down one honest thing about your day.',
    neutral: 'Give a fair compliment to someone who earned it.',
  },
  ar12: {
    outdoor: 'Look at a familiar building from a spot you never stand in.',
    indoor: 'Rearrange one thing in your space to see it differently.',
    night: 'Lie down and look at the ceiling for three minutes. Let go.',
    neutral: 'Try doing a normal task in a completely different way.',
  },
  ar13: {
    outdoor: 'Find something fallen or finished (a leaf, a petal) and photograph it.',
    indoor: 'Throw away or donate one thing you no longer need.',
    night: 'Delete five old screenshots or unused apps.',
    neutral: 'End one habit for today and notice how it feels.',
  },
  ar14: {
    outdoor: 'Walk slowly enough to notice three sounds around you.',
    indoor: 'Make a drink by mixing two things you like.',
    night: 'Drink a glass of water and stretch before bed.',
    neutral: 'Balance your day: one hour of work, then a real break.',
  },
  ar15: {
    outdoor: 'Leave your phone in your bag for an entire walk.',
    indoor: 'Notice one habit that pulls you in, and skip it once today.',
    night: 'Put your phone across the room when you go to sleep.',
    neutral: 'Write down one thing that has too much hold on you.',
  },
  ar16: {
    outdoor: 'Take a completely new route home, even if it is longer.',
    indoor: 'Clear your desk completely and start fresh.',
    night: 'Write down one plan that is not working and cross it out.',
    neutral: 'Shake up your routine with one surprise for yourself.',
  },
  ar17: {
    outdoor: 'Find the brightest spot outside and stand in it for a minute.',
    indoor: 'Write a short hopeful note and leave it for someone to find.',
    night: 'Go out and try to spot one star, or the moon.',
    neutral: 'Write down one thing you are looking forward to.',
  },
  ar18: {
    outdoor: 'Photograph a shadow that looks like something else.',
    indoor: 'Write down a worry, then write the most likely real outcome.',
    night: 'Take a short evening walk and photograph the moon or a lamp.',
    neutral: 'Notice one feeling today without trying to explain it.',
  },
  ar19: {
    outdoor: 'Eat a snack or meal outside in the sunlight.',
    indoor: 'Open the blinds and do one task by the brightest window.',
    night: 'Watch or listen to something that makes you laugh.',
    neutral: 'Celebrate one small win today, out loud.',
  },
  ar20: {
    outdoor: 'Walk somewhere and reflect on how this semester has changed you.',
    indoor: 'Reread an old note or message and see how you have grown.',
    night: 'Write one thing you forgive yourself for.',
    neutral: 'Answer a message you have been avoiding.',
  },
  ar21: {
    outdoor: 'Walk a full loop (a block, a quad) and end where you started.',
    indoor: 'Finish one thing you started and never completed.',
    night: 'Write down how today felt in exactly three words.',
    neutral: 'Complete one task fully before starting another.',
  },
};

/**
 * Hand-written missions for the 56 Minor Arcana, based on each card's meaning.
 * Order in each tuple: [outdoor, indoor, night, neutral].
 */
const MINOR: Record<string, [string, string, string, string]> = {
  // ---- Wands: energy, creativity, ambition ----
  waac: ['Walk somewhere new and write down the first idea that pops into your head.', 'Start a brand-new creative thing: one sketch, one verse, or one recipe.', 'Write down one idea that excites you before bed.', 'Act on a new idea within one hour of having it.'],
  wa02: ['Find a high spot, look out at the view, and name one goal for next year.', 'Make two columns: where you are now and where you want to be.', 'Write tomorrow\'s top goal on a sticky note by your door.', 'Choose between two options you have been weighing.'],
  wa03: ['Walk to the edge of campus, look past it, and photograph the horizon.', 'Spend 15 minutes researching one opportunity: an internship, club, or trip.', 'Write down three places you want to go someday.', 'Send one message that opens a door to a future opportunity.'],
  wa04: ['Celebrate something small outside with a friend, even a snack on a bench.', 'Make your room feel festive with one small decoration.', 'Join or host a short hangout with the people you live with.', 'Celebrate a milestone you rushed past this month.'],
  wa05: ['Play a quick, friendly game outside: frisbee, a race, anything.', 'Play a board or card game with someone, and play to win.', 'Write down one disagreement and the other side\'s best argument.', 'Challenge a friend to a small, friendly competition.'],
  wa06: ['Walk with your head up and photograph something that looks triumphant.', 'List three wins from this semester and put one on your wall.', 'Tell someone about one thing you are proud of today.', 'Congratulate someone on a win, out loud.'],
  wa07: ['Climb to the top of some stairs or a hill and stand your ground for a minute.', 'Say no to one thing that does not fit your priorities.', 'Write down one belief you would stand up for.', 'Block one hour for yourself and protect it.'],
  wa08: ['Walk briskly for 10 minutes without stopping.', 'Clear five quick tasks in 15 minutes.', 'Reply to every message you have left unanswered.', 'Do the fastest task on your list right now.'],
  wa09: ['Take the long way to class, even if you are tired.', 'Go back to something you gave up on and do 10 more minutes.', 'Write down what keeps you going when things are hard.', 'Push through the last step of a hard task.'],
  wa10: ['Head out carrying only what you truly need.', 'Hand off or drop one task from your list.', 'Write down everything weighing on you, then circle just one to handle.', 'Ask someone for help with one thing.'],
  wapa: ['Explore a campus building you have never been inside.', 'Spend 15 minutes learning about something totally new to you.', 'Write down three questions you are curious about.', 'Ask someone about their passion and really listen.'],
  wakn: ['Go on a spontaneous 20-minute adventure with no destination.', 'Rearrange one corner of your space on impulse.', 'Dance to one full song in your room.', 'Do one bold thing you would normally talk yourself out of.'],
  waqu: ['Wear something that makes you feel confident and go for a walk.', 'Introduce yourself to someone new in a class or study space.', 'Write a confident note to your future self.', 'Speak up once in a group today.'],
  waki: ['Lead a friend on a walk to a spot you love.', 'Write a one-page vision for something you want to build.', 'Plan next week as if you were the boss of your schedule.', 'Take the lead on a group decision.'],

  // ---- Cups: feelings, relationships, intuition ----
  cuac: ['Find water (a fountain, pond, or puddle) and photograph it.', 'Make a warm drink for yourself or someone else.', 'Write down one feeling you had today, without judging it.', 'Tell someone you care about them.'],
  cu02: ['Take a walk with one person and trade one honest story.', 'Share a meal or coffee one-on-one with someone.', 'Send a message to someone you feel connected to.', 'Do one small kind thing for someone close to you.'],
  cu03: ['Meet friends outside and take a group photo.', 'Plan a small get-together or study party.', 'Video-call a friend just to catch up.', 'Celebrate a friend\'s good news.'],
  cu04: ['Sit under a tree and notice one thing you have been taking for granted.', 'Say yes to one invitation you would normally ignore.', 'Write down one thing you are grateful for that you overlooked.', 'Notice an opportunity you have been ignoring, and take it.'],
  cu05: ['Take a walk and name what you still have, not what you lost.', 'Write down one regret, then one thing it taught you.', 'Let yourself feel something sad for five minutes, then do something kind for yourself.', 'Turn around and notice the good that is still standing.'],
  cu06: ['Visit a park and do something you loved as a kid.', 'Eat or drink a childhood favorite.', 'Look through old photos and send one to someone in it.', 'Reach out to an old friend.'],
  cu07: ['Daydream on a walk, then pick one dream to take a real step toward.', 'Write down five wishes, then cross out all but one.', 'List your options for a decision and choose the most realistic one.', 'Turn one daydream into one concrete action.'],
  cu08: ['Walk away from your usual spot and find somewhere quieter.', 'Mute one group chat or unfollow accounts that drain you.', 'Write down something you are ready to move on from.', 'Step away from one thing that no longer fulfills you.'],
  cu09: ['Treat yourself to a favorite snack outside.', 'Make a list of wishes that have already come true.', 'Do one thing tonight purely because it makes you happy.', 'Make a wish, then do one thing toward it.'],
  cu10: ['Spend time outdoors with people who feel like home.', 'Call or text family and share one happy thing.', 'Write down what "home" feels like to you.', 'Create one small moment of harmony: a shared meal or a kind word.'],
  cupa: ['Look for a surprising little thing on your walk and photograph it.', 'Write a short poem or doodle about how you feel.', 'Write down a hunch you had today.', 'Say yes to something unexpected.'],
  cukn: ['Follow your heart: walk wherever feels right.', 'Write a kind note to someone you admire.', 'Listen to a song that moves you, with your full attention.', 'Make one choice today guided by your heart.'],
  cuqu: ['Check on a friend in person and listen more than you talk.', 'Make yourself a cozy comfort corner for an hour.', 'Do a slow self-care routine before bed.', 'Offer someone empathy without trying to fix anything.'],
  cuki: ['Walk slowly and breathe deeply for five minutes.', 'Respond calmly to one stressful thing today.', 'Do a five-minute breathing exercise before sleep.', 'Stay calm in one moment that would normally upset you.'],

  // ---- Swords: thoughts, truth, decisions ----
  swac: ['Walk in fresh air and decide one thing you have been unsure about.', 'Write the clearest one-sentence version of a problem you have.', 'Write down one truth you realized today.', 'Cut through the confusion: make one clear decision.'],
  sw02: ['Flip a coin for a small decision and notice which side you hoped for.', 'Write pros and cons for a choice you have been avoiding.', 'Write down both sides of a decision and sleep on it.', 'Stop avoiding one decision and make it.'],
  sw03: ['Take a gentle walk to work through a hard feeling.', 'Write about something that hurt, then close the notebook.', 'Let yourself cry or rest tonight, no judgment.', 'Be gentle with a sore spot today.'],
  sw04: ['Sit on a bench or lie on the grass and rest for 10 minutes.', 'Take a 20-minute nap or quiet rest.', 'Go to bed 30 minutes earlier than usual.', 'Schedule real rest today and protect it.'],
  sw05: ['Walk off frustration instead of arguing.', 'Let go of winning one small argument.', 'Write down a conflict and what you would lose by "winning" it.', 'Choose peace over being right once today.'],
  sw06: ['Take a calmer route, like a quiet path, to where you are going.', 'Move your study spot somewhere new for the day.', 'Write down what you are leaving behind and what you are heading toward.', 'Take one step away from a hard situation.'],
  sw07: ['Find a hidden or little-known spot on campus.', 'Create a clever shortcut for a task you repeat.', 'Plan one thing strategically for tomorrow.', 'Be honest about one thing you have been avoiding.'],
  sw08: ['Walk out of your usual area and notice you are free to go anywhere.', 'Write down one "I can\'t" and rewrite it as "I could try."', 'Name one fear that is boxing you in.', 'Do one thing you believed you could not do.'],
  sw09: ['Get outside in daylight for 10 minutes to quiet your mind.', 'Write down every worry, then mark which ones are actually happening.', 'Put your phone away and write one comforting thought before bed.', 'Talk to someone about a worry instead of carrying it alone.'],
  sw10: ['Watch the sky change and let a hard day end.', 'Close one chapter: finish or quit something draining.', 'Write "today is over" and one good thing tomorrow could bring.', 'Accept that something is over, and start fresh.'],
  swpa: ['Watch people or birds outside for 10 minutes like a detective.', 'Learn one new fact and explain it to someone.', 'Read about something you know nothing about.', 'Ask one sharp question in class or in a conversation.'],
  swkn: ['Walk to your next destination fast and with purpose.', 'Tackle your hardest task first.', 'Plan exactly how you will start tomorrow\'s hardest task.', 'Say directly what you have been hinting at.'],
  swqu: ['Take a solo walk and enjoy your own company.', 'Set one clear boundary in a message or conversation.', 'Write down one boundary you want to keep.', 'Give someone honest, kind feedback.'],
  swki: ['Walk and think through a problem step by step.', 'Make one decision based on facts, not mood.', 'Write a short reflection on a lesson you learned this week.', 'Explain something complicated to a friend in simple words.'],

  // ---- Pentacles: body, work, money, daily life ----
  peac: ['Find a coin-shaped thing outside (a leaf, a stone) and keep it as a token.', 'Start one tiny savings or study habit today.', 'Write down one practical opportunity you could take this week.', 'Plant a seed: start something small that could grow.'],
  pe02: ['Balance on a curb or line for one minute.', 'Make a simple schedule that balances study and rest.', 'Write down everything you are juggling and drop one thing for tomorrow.', 'Balance your budget or to-do list for the week.'],
  pe03: ['Work on something with a classmate outdoors.', 'Join a study group or team up on a task.', 'Thank someone you work well with.', 'Ask someone with a skill you admire to teach you one thing.'],
  pe04: ['Go somewhere and come back without spending any money.', 'Track every expense you make today.', 'Write down one thing you are holding too tightly.', 'Have a no-spend day.'],
  pe05: ['Bring something warm to someone, or donate to a local cause.', 'Ask for help with something you have struggled with alone.', 'Check in on a friend who might be having a hard time.', 'Notice where support is available, and use it.'],
  pe06: ['Buy or give a small treat to someone.', 'Donate one item you do not use.', 'Write down a time someone helped you, and thank them.', 'Give or receive help graciously today.'],
  pe07: ['Look at a tree and think about what it took to grow.', 'Review your progress on a long-term goal.', 'Write down one thing you are patiently growing.', 'Spend 20 minutes on a long-term goal.'],
  pe08: ['Practice a physical skill outside for 15 minutes.', 'Practice one skill with full focus for 30 minutes.', 'Carefully review your notes from today.', 'Practice something until you are slightly better at it.'],
  pe09: ['Enjoy a garden or green space on your own.', 'Treat yourself to something nice you earned.', 'Make your evening feel a little luxurious.', 'Do one thing on your own that you usually ask for help with.'],
  pe10: ['Visit a place that feels old and lasting, like a historic building.', 'Ask a family member to tell you a family story.', 'Write down one value you want to pass on.', 'Do something today your future self will thank you for.'],
  pepa: ['Study outside for 20 minutes.', 'Start learning a new practical skill: a tutorial or a recipe.', 'Make a plan to learn one thing this month.', 'Take one concrete step toward a practical goal.'],
  pekn: ['Take a steady walk at the same pace the whole way.', 'Do your routine tasks thoroughly, with no shortcuts.', 'Prep everything for tomorrow so the morning is easy.', 'Be reliable: finish exactly what you promised.'],
  pequ: ['Care for something outside: water a plant or pick up litter.', 'Cook a simple, healthy meal.', 'Tidy your space so it feels calm and comfortable.', 'Take care of your body today: water, food, and sleep.'],
  peki: ['Walk around campus and notice the resources you have access to.', 'Make a simple budget or money plan.', 'Write down three things that make you feel secure.', 'Make one practical decision for your future security.'],
};

/**
 * One any-weather mission per card for when it is drawn reversed,
 * based on the card's reversed meaning (blocked, overdone, or turned inward).
 */
const REVERSED: Record<string, string> = {
  // ---- Major Arcana ----
  ar00: 'Before saying yes to something new today, wait ten minutes and check in with yourself.',
  ar01: 'Pick one unfinished project and ignore everything else for 30 minutes.',
  ar02: 'Write down one decision you made against your gut, and what you would do now.',
  ar03: 'Do one thing purely for your body today: stretch, nap, or eat a real meal.',
  ar04: 'Let someone else make one plan today and just go along with it.',
  ar05: 'Do one routine thing today in a way nobody told you to.',
  ar06: 'Name one value you have not been acting on, and do one small thing for it.',
  ar07: 'Write your two competing priorities side by side and choose one for today.',
  ar08: 'Write one kind sentence to yourself and read it out loud.',
  ar09: 'You have been alone enough: invite someone for a short coffee or walk.',
  ar10: 'List three hard times that already passed in your life. This one will too.',
  ar11: 'Own up to one small mistake to the person it affected.',
  ar12: 'Make the small decision you have been stalling on before tonight.',
  ar13: 'Unfollow or mute one account that no longer makes you feel good.',
  ar14: 'Cut one thing you overdo today (caffeine, scrolling, snacks) in half.',
  ar15: 'You are breaking free: replace one bad-habit moment today with a short walk.',
  ar16: 'Write down the change you are avoiding and take one first step.',
  ar17: 'List five small things that went right this week.',
  ar18: 'The fog is lifting: ask someone directly about something that has confused you.',
  ar19: 'Spend ten minutes in daylight, even if it is cloudy, and notice one bright thing.',
  ar20: 'Catch one self-critical thought and rewrite it the way you would talk to a friend.',
  ar21: 'You are almost there: list what is left on one project and finish the smallest item.',

  // ---- Wands ----
  waac: 'No spark today? Do five minutes of something you used to love and see if it returns.',
  wa02: 'Do one small thing outside your comfort zone instead of playing it safe.',
  wa03: 'Write down one obstacle slowing you down and one way around it.',
  wa04: 'Do one thing that makes your space feel more stable and yours.',
  wa05: 'Address one small conflict you have been avoiding, calmly.',
  wa06: 'Do something good today without needing anyone to notice.',
  wa07: 'Feeling overwhelmed? Drop one thing from your list instead of fighting everything.',
  wa08: 'Things feel slow: finish one small task completely to get unstuck.',
  wa09: 'You are exhausted: take a real 20-minute break with no guilt.',
  wa10: 'Put one burden down today: delegate, postpone, or drop it.',
  wapa: 'Pick one of your many ideas and give it 15 focused minutes.',
  wakn: 'Slow down: think through one decision before you act on it.',
  waqu: 'Do one thing that rebuilds your confidence instead of comparing yourself.',
  waki: 'Listen fully to someone else\'s plan before sharing yours.',

  // ---- Cups ----
  cuac: 'Let yourself feel one emotion you have been holding back.',
  cu02: 'Clear up one small misunderstanding with someone.',
  cu03: 'Reconnect with one friend you have drifted away from.',
  cu04: 'Your interest is coming back: try one new thing today.',
  cu05: 'You are ready to move on: do one thing that marks a fresh start.',
  cu06: 'Let go of one memory you keep replaying, and focus on today.',
  cu07: 'Clarity is coming: make the choice you have been dreaming about.',
  cu08: 'Write down what is keeping you from leaving something behind.',
  cu09: 'Notice where you feel unsatisfied and name what you actually want.',
  cu10: 'Reach out to someone you have felt disconnected from.',
  cupa: 'Notice one feeling and name it without reacting to it.',
  cukn: 'Don\'t let your mood decide for you: finish one task anyway.',
  cuqu: 'Care for yourself first: do one thing just for you.',
  cuki: 'Don\'t bottle it up: tell someone how you really feel.',

  // ---- Swords ----
  swac: 'Feeling confused? Write down every thought, then circle the one that is true.',
  sw02: 'Too much information: decide using only the two facts that matter most.',
  sw03: 'You are healing: do one thing that feels like moving forward.',
  sw04: 'You are restless: try a five-minute breathing exercise.',
  sw05: 'Make peace with someone you argued with.',
  sw06: 'Finish one piece of unfinished business before moving on.',
  sw07: 'Come clean about one small thing you have been hiding.',
  sw08: 'You are breaking free: take one step out of a situation that has felt stuck.',
  sw09: 'Hope is coming back: reach out to someone and talk it through.',
  sw10: 'You are recovering: do one small thing that feels like a new start.',
  swpa: 'Think before speaking: pause once before you reply today.',
  swkn: 'Slow down: double-check one thing before you send or submit it.',
  swqu: 'Soften up: add some warmth to one conversation today.',
  swki: 'Use your words to help someone, not to win.',

  // ---- Pentacles ----
  peac: 'Don\'t miss it this time: follow up on an opportunity you let slip.',
  pe02: 'You are overcommitted: drop or postpone one thing.',
  pe03: 'Fix one teamwork problem by talking it through.',
  pe04: 'Loosen your grip: share something you have been holding on to.',
  pe05: 'Things are improving: notice one sign that life is getting better.',
  pe06: 'Be generous with yourself: give yourself one small gift.',
  pe07: 'Impatient? Write down what is already growing, even if it is slow.',
  pe08: 'Done is better than perfect: finish one thing at "good enough."',
  pe09: 'You have been working too hard: take a guilt-free break.',
  pe10: 'Reach out to family to ease one small tension.',
  pepa: 'Stop procrastinating: start the thing for just five minutes.',
  pekn: 'Stuck in a rut? Change one small thing in your routine.',
  pequ: 'Balance work and home: stop working at a set time tonight.',
  peki: 'Value what money can\'t buy: spend time, not money, on someone.',
};

function missionSetFor(cardId: string, lang: Lang): MissionSet | undefined {
  if (lang === 'zh' && MISSIONS_ZH[cardId]) {
    const z = MISSIONS_ZH[cardId];
    return { outdoor: z[0], indoor: z[1], night: z[2], neutral: z[3] };
  }
  const major = MAJOR_MISSIONS[cardId];
  if (major) return major;
  const m = MINOR[cardId];
  return m ? { outdoor: m[0], indoor: m[1], night: m[2], neutral: m[3] } : undefined;
}

/**
 * Which of a card's missions fit the weather, best first.
 * Outdoor missions are skipped when it is raining or dark.
 */
const SWAP_ORDER: Record<WeatherKind, WeatherKind[]> = {
  outdoor: ['outdoor', 'neutral', 'indoor', 'night'],
  indoor: ['indoor', 'neutral', 'night'],
  night: ['night', 'neutral', 'indoor'],
  neutral: ['neutral', 'indoor', 'outdoor', 'night'],
};

/**
 * All of this card's missions that fit today's weather, best match first.
 * A reversed card leads with its reversed mission.
 */
export function missionOptions(cardId: string, weather: WeatherKind, reversed = false, lang: Lang = 'en'): string[] {
  const set = missionSetFor(cardId, lang);
  if (!set) return [lang === 'zh' ? '今天做一件這張牌讓你想到的小事。' : 'Do one small thing today that this card reminds you of.'];
  const upright = SWAP_ORDER[weather].map((k) => set[k]);
  const revText = lang === 'zh' ? (REVERSED_ZH[cardId] ?? REVERSED[cardId]) : REVERSED[cardId];
  const rev = reversed && revText ? [revText] : [];
  return [...new Set([...rev, ...upright])];
}

/** swapIndex 0 is the best match; each Swap moves to the card's next mission and loops. */
export function missionFor(
  cardId: string,
  weather: WeatherKind,
  reversed = false,
  swapIndex = 0,
  lang: Lang = 'en',
): string {
  const options = missionOptions(cardId, weather, reversed, lang);
  return options[swapIndex % options.length];
}

/**
 * The mission text for a saved draw, in the current language.
 * Draws keep which card / weather / swap they got, so switching language re-reads the same mission.
 */
export function missionText(
  entry: { cardId: string; reversed: boolean; mission?: string; swapIndex?: number; weather?: { kind: WeatherKind } },
  lang: Lang,
): string | undefined {
  if (!entry.mission) return undefined;
  return missionFor(entry.cardId, entry.weather?.kind ?? 'neutral', entry.reversed, entry.swapIndex ?? 0, lang);
}
