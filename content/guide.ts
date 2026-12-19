/**
 * What the guide says: Kylee, standing beside each landmark in a speech
 * bubble. Plain text only, each line at most 140 characters (tested), in her
 * voice and from what the site already says. Edit freely: no code reads these
 * words, only the keys.
 *
 * DRAFT for Kylee's review: written for her from the existing copy.
 */
export const guide = {
  /**
   * Said first, the first time a visitor reaches the planet in a visit, with a choice of the tour or a look round
   * alone. `late` only when the visitor's own clock says it is late (the last band of `greetings`, content/sky.ts),
   * whichever of day and night the site is showing.
   */
  greeting: {
    usual: 'Hi, I’m Kylee! This little planet holds pretty much everything I’ve made. Want me to show you around, or explore on your own?',
    late: 'Hi, I’m Kylee! Up late too? This little planet holds pretty much everything I’ve made. Want a tour, or explore on your own?',
  },

  /** Before the place's own line, the first time a visitor lands straight on a place rather than the planet. */
  hello: 'Hi, I’m Kylee.',

  /** One line at each place, by its id (`content/world.ts`). */
  places: {
    home: 'Home: the background behind the work. Say hi to the dogs and the cats on your way in, and mind the koi.',
    'three-things': 'These three flags are the things I try to live by at work. Come read them.',
    beacon: 'My whole department plans, tracks and reviews its work in Beacon. Its dashboard is called the Lighthouse, hence the lighthouse.',
    '403hq': 'A big client put their contract out to bid, so I built them this portal in six weeks. They stayed.',
    aura: 'AURA adds accessibility tools to any of our sites with one line of code. It’s on more than 15 of them now.',
    ruckus: 'Eleven multiplayer games, built to replace an engagement tool nobody liked. The striped ball does turn, slowly.',
    'nbs-website': 'I rebuilt all 66 pages of our company website. Marketing can edit it themselves now, and AURA runs here too.',
    'on-the-go': 'This is what I’m building at work right now: Paragon, Onboarding, the Arc modules, and the processes that keep it all running.',
    'tiny-frenzy-games': 'My one-person game studio. One dev, all the frenzy. Yes, the joystick on the roof wiggles.',
    eliminated: 'A wholesome party game where everyone dies. Lose, and you’re boxed up with a little pink bow.',
    'eliminated-site': 'The front door for the game: one page, a press kit, and no cookies or trackers.',
    'jimothy-and-pidge': 'A round raccoon and his pigeon pal take Seattle back from the Terrible Trapper. It’s always raining here.',
    'kingdoms-and-crowns': 'My homeschool planner. Finishing schoolwork earns time in the Realm, a 3D world where every quest builds up your village.',
    'the-budget': 'We don’t get paid on the first of the month, so I built a budget that plans around paydays.',
    // DRAFT: Kylee's review
    dnd4noobs: 'Pip plays at the tavern door. She teaches new players to play D&D, one roll at a time.',
    syncbridge: 'My hiring take-home: a real-feeling internal tool and one vague ticket. Candidates walk us through what they found.',
    'ember-tattoo': 'My friend’s tattoo studio needed a website as good as their work, so I built them one.',
    art: 'Digital, pencil, ink and paint. Anime turns up in my art whether I plan it or not.',
    'tattoo-designs': 'Designs I drew for people who got them. Scroll or pinch to zoom in on the board.',
    'off-the-clock': 'Here’s what I’m up to when I log off: reading, hiking, games, D&D and concerts. Press [ and ] to walk around the mountain.',
    post: 'Want to say hello back? Drop me a letter: the form is in the panel.',
  } as Record<string, string>,

  /** The tour: the links the bubble offers, and what she says at the last stop. */
  tour: {
    /** On the greeting: go to the first stop. */
    start: 'Show me around',
    /** On the greeting: close it and look round alone. */
    alone: 'I’ll explore',
    next: 'Next',
    back: 'Back',
    /** Said after the place's line at the last stop. */
    last: 'That’s everything! Thanks for taking the tour with me.',
    /** At the last stop, in place of Next. */
    finish: 'Back to the planet',
    /** The tour bar's control while the tour is paused: it steps along by itself again. */
    play: 'Play the tour',
    /** The same control while it is playing. */
    pause: 'Pause the tour',
  },

  /** Over the planet after the greeting, taking turns. */
  idle: [
    'Click any building to go and see it. I’ll meet you there.',
    'At a place, [ and ] walk you round it, - and + zoom, and 0 puts the view back. On a phone, double-tap.',
  ],

  /** The controls round her and the visitor's character. */
  controls: {
    /** The bubble's close button: hints off for the rest of the visit. */
    hide: 'Hide guide hints',
    /** Brings them back. */
    show: 'Show guide hints',
    /** Opens the character picker. */
    change: 'Change your character',
    /** The visitor's character beside her greeting: who it is, over the button's word. DRAFT for Kylee's review. */
    you: 'This is you',
    /** The word on the character control: under "This is you", and beside the visitor's own small picture in her bubble. DRAFT for Kylee's review. */
    changeShort: 'Change',
    /** On the folded bubble: opens what she says. */
    open: 'What Kylee says',
    /** Folds the bubble down to her face. */
    fold: 'Fold away',
    pickerTitle: 'Pick your character',
    pickerIntro: 'Whoever you make walks round with you. It’s kept on this device only.',
    /** The picker's three groups of choices. */
    age: 'Age',
    style: 'Style',
    skin: 'Skin tone',
    /** The picture of the character as chosen. */
    preview: 'Your character as chosen',
    done: 'Done',
    close: 'Close',
  },
} as const
