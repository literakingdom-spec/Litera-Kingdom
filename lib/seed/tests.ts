import { choices, type SeedTest } from './types.ts'

// The two tests mirror each other: same skills, same order, same question types
// and same points (25 each). Only the passage changes, so a higher posttest
// score means growth and not an easier test.

export const PRETEST: SeedTest = {
  kind: 'pretest', title: 'Litera Kingdom Pretest: Pandora\'s Jar',
  instructions: 'Read the passage, then answer every question. You can take this test only once. It does not affect your coins or stars, so just do your best.',
  passage: `When the world was young, there was no sickness and no sorrow. Then Zeus gave a wedding gift to a young woman named Pandora. It was a large clay jar, sealed with wax.

"It is yours," he said, "but you must never open it."

Pandora put the jar in the corner of her house. She swept around it. She hung a cloth over it. But every night, as she lay in bed, the jar seemed to whisper her name. What gift must never be opened?

One evening, when she was alone, she scraped away the wax. "Only a small look," she told herself. She lifted the lid by the width of a finger.

Out they flew, like a cloud of angry wasps: Sickness, Envy, Hunger and Grief. They rushed past her face and through the window, into the world. Pandora slammed the lid down, but the jar was already empty.

Almost empty. Something small was still beating against the side, as gently as a moth. Pandora was trembling, but she lifted the lid once more. Out came Hope, the last and smallest of all, and it followed the others into the dark.`,
  questions: [
    { type: 'multiple_choice', points: 2, data: choices(3, 'Clay jars break easily.', 'Wedding gifts should be expensive.', 'Even when things go wrong, there is still hope.', 'It is dangerous to live alone.'),
      prompt: 'Which sentence best states the theme of the story?', explanation: 'Troubles escape into the world, but Hope follows them. The ending points to the lesson.' },
    { type: 'multiple_choice', points: 2, data: choices(1, 'She is curious about what is inside.', 'She is angry with Zeus.', 'She needs the jar to carry water.', 'A neighbor tells her to open it.'),
      prompt: 'Why does Pandora open the jar the first time?', explanation: 'She wonders "What gift must never be opened?" and wants "only a small look." She is curious.' },
    { type: 'sequencing', points: 1, data: { items: ['Zeus gives Pandora a sealed jar.', 'Pandora hangs a cloth over the jar.', 'Sickness and Envy fly out.', 'Hope leaves the jar.'] },
      prompt: 'Put these events in the correct order.', explanation: 'She first tries to ignore the jar. Then the troubles escape, and Hope comes out last.' },
    { type: 'multiple_choice', points: 2, data: choices(4, 'Zeus gives her a gift.', 'She sweeps around the jar.', 'She goes to bed.', 'She opens the jar and the troubles fly out.'),
      prompt: 'Which event is the climax of the story?', explanation: 'Opening the jar is the moment of greatest tension, and it changes the world.' },
    { type: 'true_false', points: 2, data: { correct: false },
      prompt: 'The story takes place in a busy market.', explanation: 'False. The events happen in Pandora\'s house, where she keeps the jar in a corner.' },
    { type: 'multiple_choice', points: 2, data: choices(2, 'Metaphor', 'Simile', 'Rhyme', 'Dialogue'),
      prompt: '"Out they flew, like a cloud of angry wasps." Which figure of speech is this?', explanation: 'It compares the troubles with wasps using the word "like," so it is a simile.' },
    { type: 'multiple_choice', points: 2, data: choices(3, 'Simile', 'Rhythm', 'Personification', 'Stage direction'),
      prompt: '"The jar seemed to whisper her name." Which figure of speech is this?', explanation: 'Whispering is something people do. Giving that action to a jar is personification.' },
    { type: 'enumeration', points: 1, data: { answers: [['sickness'], ['envy'], ['hunger'], ['grief']] },
      prompt: 'List the four troubles that fly out of the jar.', explanation: 'Sickness, Envy, Hunger and Grief.' },
    { type: 'matching', points: 1, data: { pairs: [
      { left: 'sealed', right: 'closed tightly' }, { left: 'trembling', right: 'shaking with fear' }, { left: 'sorrow', right: 'deep sadness' }] },
      prompt: 'Match each word from the story with its meaning.', explanation: 'The jar was closed with wax, Pandora was shaking with fear, and sorrow is another word for great sadness.' },
    { type: 'multiple_choice', points: 2, data: choices(1, '(lifting the lid slowly)', '"Only a small look."', '"It is yours."', 'Pandora'),
      prompt: 'If this story became a play, which of these would be a stage direction?', explanation: 'A stage direction tells the actor what to do. It is usually written in parentheses and is not spoken.' },
  ],
}

export const POSTTEST: SeedTest = {
  kind: 'posttest', title: 'Litera Kingdom Posttest: The Golden Touch',
  instructions: 'Read the passage, then answer every question. You can take this test only once. Show what you have learned in the kingdom.',
  passage: `King Midas was rich, but he wanted to be richer. One day he was kind to an old friend of the god Dionysus, and the god offered him any wish he liked.

"Let everything I touch turn to gold," said Midas at once.

"Are you certain?" asked the god. Midas was certain.

He ran home laughing. He touched an oak branch, and it shone. He touched the gate, the door and the cups on his table. The whole palace glittered like the morning sun. Then he sat down to eat. The bread turned hard between his teeth. The wine became a golden stone in his throat.

The room was silent. The gold stared at him from every wall.

Just then his little daughter ran in with a handful of flowers. "Father, look!" she cried, and before he could move, she threw her arms around him. Her voice stopped. Her cheek was cold against his hand.

Midas wept. He begged the god to take back the gift. "Wash in the river," said Dionysus, "and carry water to all that you have touched." Midas ran to the river. He carried the water home himself, spilling it as he went, and he poured the first jar over his daughter. She blinked, and sneezed, and asked him why he was crying.`,
  questions: [
    { type: 'multiple_choice', points: 2, data: choices(2, 'Gold is heavier than bread.', 'The people we love are worth more than riches.', 'Kings should never eat alone.', 'Rivers can be dangerous.'),
      prompt: 'Which sentence best states the theme of the story?', explanation: 'Midas gets all the gold he wants and then begs to lose it, because he has lost his daughter.' },
    { type: 'multiple_choice', points: 2, data: choices(4, 'He is hungry.', 'He wants to please his daughter.', 'The god tells him what to wish for.', 'He is greedy for more wealth.'),
      prompt: 'Why does Midas wish for the golden touch?', explanation: 'The first sentence tells us that he "was rich, but he wanted to be richer."' },
    { type: 'sequencing', points: 1, data: { items: ['The god offers Midas a wish.', 'The bread turns hard in his mouth.', 'His daughter throws her arms around him.', 'Midas carries water from the river.'] },
      prompt: 'Put these events in the correct order.', explanation: 'The wish comes first, the trouble with food is the first warning, and losing his daughter sends him to the river.' },
    { type: 'multiple_choice', points: 2, data: choices(1, 'His daughter hugs him and turns to gold.', 'He touches an oak branch.', 'He is kind to an old friend of the god.', 'He sits down to eat.'),
      prompt: 'Which event is the climax of the story?', explanation: 'This is the moment of greatest tension. It changes what Midas wants.' },
    { type: 'true_false', points: 2, data: { correct: true },
      prompt: 'Most of the story takes place in the palace of Midas.', explanation: 'True. He runs home and touches the gate, the door and the cups on his table, and his daughter finds him there.' },
    { type: 'multiple_choice', points: 2, data: choices(3, 'Metaphor', 'Personification', 'Simile', 'Dialogue'),
      prompt: '"The whole palace glittered like the morning sun." Which figure of speech is this?', explanation: 'It compares the palace with the sun using the word "like," so it is a simile.' },
    { type: 'multiple_choice', points: 2, data: choices(1, 'Personification', 'Simile', 'Rhyme', 'Stage direction'),
      prompt: '"The gold stared at him from every wall." Which figure of speech is this?', explanation: 'Gold cannot stare. Giving it a human action is personification.' },
    { type: 'enumeration', points: 1, data: { answers: [['oak branch', 'branch', 'oak'], ['gate'], ['door'], ['cups', 'cup']] },
      prompt: 'List the four things Midas touches before he sits down to eat.', explanation: 'An oak branch, the gate, the door and the cups on his table.' },
    { type: 'matching', points: 1, data: { pairs: [
      { left: 'certain', right: 'completely sure' }, { left: 'glittered', right: 'shone brightly' }, { left: 'begged', right: 'asked with great feeling' }] },
      prompt: 'Match each word from the story with its meaning.', explanation: 'Midas was sure of his wish, the palace shone like the sun, and he asked desperately to lose the gift.' },
    { type: 'multiple_choice', points: 2, data: choices(4, '"Father, look!"', '"Are you certain?"', 'Dionysus', '(pouring water over her shoulders)'),
      prompt: 'If this story became a play, which of these would be a stage direction?', explanation: 'A stage direction tells the actor what to do. It is usually written in parentheses and is not spoken.' },
  ],
}
