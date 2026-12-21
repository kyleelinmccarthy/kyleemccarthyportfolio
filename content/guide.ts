/**
 * What the guide says: Kylee, standing beside each landmark in a speech
 * bubble. Plain text only, each line at most 140 characters (tested), in her
 * voice and from what the site already says. Edit freely: no code reads these
 * words, only the keys.
 *
 * Plain and specific: what each place is, and why it was worth building (her
 * direction, 2026-12-21). No punchlines, slogans or em-dashes.
 */
export const guide = {
  /**
   * Said first, the first time a visitor reaches the planet in a visit, with a choice of the tour or a look round
   * alone. `late` only when the visitor's own clock says it is late (the last band of `greetings`, content/sky.ts),
   * whichever of day and night the site is showing.
   */
  greeting: {
    usual: 'Hi, I’m Kylee. This planet holds my work projects, apps, games and art. Want a tour, or would you rather explore?',
    late: 'Hi, I’m Kylee. Up late too? This planet holds my work projects, apps, games and art. Want a tour, or would you rather explore?',
  },

  /** Before the place's own line, the first time a visitor lands straight on a place rather than the planet. */
  hello: 'Hi, I’m Kylee.',

  /** One line at each place, by its id (`content/world.ts`). */
  places: {
    home: 'This is home: my background, my career and my résumé. My dogs and cats live here too, and there’s a koi pond out front.',
    'work-philosophy': 'Each of these flags is one of the ideas I try to work by. They’re written out in the panel.',
    beacon: 'My department plans, tracks and reviews its work in Beacon. It replaced three separate tools, and its dashboard is called the Lighthouse.',
    '403hq': '403HQ is a retirement plan portal we built in six weeks for one of our biggest clients. It helped us keep their contract.',
    aura: 'AURA is an accessibility toolbar I built to replace a paid plugin. It runs on more than 15 of our sites at no extra cost.',
    ruckus: 'Ruckus has eleven multiplayer games for our remote team. It replaced a paid tool that hardly anyone used.',
    'nbs-website': 'I rebuilt all 66 pages of our company website. Marketing can update it on their own now, and AURA runs on it too.',
    'on-the-go': 'These are the projects I’m building at work right now: Paragon, Onboarding and the Arc modules, plus our department processes.',
    'tiny-frenzy-games': 'My one-person game studio. One dev, all the frenzy. Yes, the joystick on the roof wiggles.',
    eliminated: 'A wholesome party game where everyone dies. Lose, and you’re boxed up with a little pink bow.',
    'eliminated-site': 'The front door for the game: one page, a press kit, and no cookies or trackers.',
    'jimothy-and-pidge': 'A round raccoon and his pigeon pal take Seattle back from the Terrible Trapper. It’s always raining here.',
    'kingdoms-and-crowns': 'A homeschool planner I built for my kids. Finishing schoolwork earns them time in a 3D game inside the app.',
    'the-budget': 'A budgeting app organized by paycheck. Our paydays don’t fall on the first of the month, so monthly budgets never worked for us.',
    // DRAFT: Kylee's review
    dnd4noobs: 'Pip plays at the tavern door. She teaches new players to play D&D, one roll at a time.',
    syncbridge: 'SyncBridge is our take-home for engineering candidates: a small working app and one support ticket to solve.',
    'ember-tattoo': 'A website I built for my friend’s tattoo studio, with booking, artist profiles and a gallery they update themselves.',
    art: 'Digital, pencil, ink and paint. Anime turns up in my art whether I plan it or not.',
    'tattoo-designs': 'Designs I drew for people who got them. Scroll or pinch to zoom in on the board.',
    'off-the-clock': 'This is what I do outside of work: reading, writing, hiking, games, D&D and concerts. Press [ and ] to walk around the mountain.',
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
