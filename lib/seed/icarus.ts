import { ICARUS_FULL } from './icarus-full.ts'
import { choices, type SeedStory } from './types.ts'

export const ICARUS: SeedStory = {
  title: 'The Wings of Icarus',
  author: 'Retold from Greek myth',
  summary: 'A clever inventor builds wings so that he and his son can escape an island prison. One of them forgets the most important rule of flying.',
  cover_url: '/levels/icarus.svg',
  full_text: ICARUS_FULL,
  passages: [
    {
      attraction_key: 'story-castle', title: 'The Tower Above the Sea', difficulty: 'easy',
      body: `On the island of Crete lived Daedalus, the finest inventor in Greece. King Minos had ordered him to build the Labyrinth, a maze so twisted that no one could find the way out. When it was finished, the king grew afraid. If Daedalus ever left Crete, he could tell its secret to the world. So Minos locked the inventor and his young son, Icarus, in a tall tower above the sea.

Every ship was searched. Every road was guarded. But each morning Daedalus watched the gulls rise past his window, and each morning he thought the same thing. "Minos may rule the land and the sea," he told his son, "but he does not rule the sky."

Day after day, the two gathered the feathers that birds dropped on the window ledge. Daedalus laid them out from shortest to longest, tied them with thread and sealed them with candle wax. Icarus held the lamp and chased the feathers that blew away, laughing. He thought it was a game. His father did not laugh. He knew what they would have to do with them.`,
      questions: [
        { type: 'essay', points: 10, data: { min_words: 40, rubric: 'Main idea stated clearly (4). Two details from the passage that support it (4). Complete sentences (2).' },
          prompt: 'What is the main idea of this passage? Support your answer with two details from the text.',
          hint: 'Ask yourself: what problem do the two characters have, and what do they decide to do about it?',
          explanation: 'A strong answer says that Daedalus uses his mind to look for freedom when every ordinary way out is closed. Good details include the guarded roads, the gulls at the window and the gathered feathers.' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Takes a position (3). Uses evidence from the passage (4). Explains the reasoning (3).' },
          prompt: 'Icarus "thought it was a game," but his father "did not laugh." What does this difference tell you about each of them? Why might it matter later in the story?',
          hint: 'Compare what the father knows with what the son knows.',
          explanation: 'Daedalus understands the danger, while Icarus sees only the fun. The writer is preparing us for a moment when Icarus may not take a warning seriously.' },
      ],
    },
    {
      attraction_key: 'plot-twist-coaster', title: 'The Flight', difficulty: 'medium',
      body: `At last the wings were ready. Daedalus fastened one pair to his own arms and the other to his son's. His hands shook as he tied the straps.

"Listen to me, Icarus," he said. "Fly the middle way. Too low, and the sea will wet your feathers. Too high, and the sun will melt the wax. Stay close to me."

They leapt from the tower. For one terrible breath they fell, and then the air caught them and held them up. Below, a fisherman dropped his rod and stared. A shepherd leaned on his staff, sure that he was seeing gods.

Icarus forgot his fear. He swooped and circled. He called to the gulls. Then he looked up at the great gold sun and began to climb. Higher and higher he went, until the air was hot and his father was only a speck below.

Drops of wax ran down his arms. One feather fell, then ten, then all of them. Icarus beat his bare arms, but there was nothing left to hold the air. He called his father's name once, and the blue water closed over him.

Daedalus circled until he saw feathers floating on the waves. He carried his son to a nearby island and buried him there. People still call that place Icaria. The inventor hung up his wings and never flew again.`,
      questions: [
        { type: 'sequencing', points: 1, data: { items: ['Daedalus warns Icarus to fly the middle way.', 'Father and son leap from the tower.', 'Icarus climbs toward the sun.', 'The wax melts and the feathers fall.', 'Daedalus buries his son on the island.'] },
          prompt: 'Put these events in the order they happen in the story.', hint: 'Find the warning first. Everything else follows from it.',
          explanation: 'The warning comes before the leap. Only after Icarus climbs too high does the wax melt, and the burial ends the story.' },
        { type: 'multiple_choice', points: 2, data: choices(3, 'Daedalus ties the straps on the wings.', 'A fisherman drops his rod and stares.', 'The wax melts and Icarus falls into the sea.', 'Daedalus hangs up his wings.'),
          prompt: 'Which event is the climax of the story?', hint: 'The climax is the moment of greatest tension, when everything changes.',
          explanation: 'The fall is the turning point. After it, nothing can go back to the way it was.' },
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'Exposition', right: 'The wings are finished and Daedalus explains the rule.' },
          { left: 'Rising action', right: 'Icarus forgets his fear and begins to climb.' },
          { left: 'Falling action', right: 'Daedalus searches and sees feathers on the waves.' },
          { left: 'Resolution', right: 'The island is named Icaria and Daedalus never flies again.' }] },
          prompt: 'Match each part of the plot with what happens in it.', hint: 'Exposition sets things up. Resolution shows how things end.',
          explanation: 'The exposition sets the rule, the rising action shows Icarus breaking it, the falling action shows the search, and the resolution tells us what is left behind.' },
      ],
    },
    {
      attraction_key: 'mystery-manor', title: 'The Empty Workshop', difficulty: 'medium',
      body: `The guard climbed the last step and pushed the tower door. It swung open too easily.

The room was cold. A lamp had burned down to nothing on the workbench. Beside it lay a spool with no thread, a pot scraped clean of wax and a row of feathers, each one too small to be of use. On the floor, in the dust, were two sets of footprints. The large ones were steady and straight. The small ones went everywhere: to the bench, to the bed, round and round in circles, and then to the window.

The window was open. Outside there was only the sky and, far below, the sea.

"He has drowned himself, and the boy too," said the second guard.

The first guard did not answer. He bent down and picked up a scrap of parchment. On it was a drawing of a gull's wing, with every feather numbered. In the corner, in a child's untidy hand, someone had written: Will we see Athens from up there?

The guard folded the parchment and slipped it inside his tunic. "Tell the king we found nothing," he said.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(2, 'In the throne room of King Minos', 'In a tower room above the sea', 'On a fishing boat near Athens', 'In the middle of the Labyrinth'),
          prompt: 'What is the setting of this scene?', hint: 'Look for what the guard climbed and what is outside the window.',
          explanation: 'The guard climbs steps to a tower door, and the window looks out on the sky with the sea far below.' },
        { type: 'multiple_choice', points: 2, data: choices(1, 'He is restless and excited.', 'He is careful and quiet.', 'He is angry with his father.', 'He is badly hurt.'),
          prompt: 'The small footprints went "round and round in circles." What does this suggest about Icarus?', hint: 'Compare the small footprints with the large ones.',
          explanation: 'The large prints are "steady and straight," but the small ones go everywhere. The contrast shows a boy too excited to keep still.' },
        { type: 'true_false', points: 2, data: { correct: false },
          prompt: 'The first guard believes that Daedalus and Icarus drowned.', hint: 'Look at what he does with the drawing.',
          explanation: 'False. He finds the drawing of a wing, hides it and tells the king nothing. His actions show that he has guessed the truth and chosen to protect them.' },
        { type: 'enumeration', points: 1, data: { answers: [['spool', 'empty spool', 'spool with no thread', 'thread'], ['pot', 'pot of wax', 'empty pot', 'wax pot', 'wax'], ['feathers', 'small feathers', 'feather', 'row of feathers']] },
          prompt: 'List three things on the workbench that are clues to how the prisoners escaped.', hint: 'Reread the second paragraph.',
          explanation: 'The empty spool, the pot scraped clean of wax and the leftover feathers are exactly what was needed to make wings.' },
      ],
    },
    {
      attraction_key: 'poetry-carousel', title: 'Song of the Gulls', difficulty: 'medium',
      body: `He rose like a spark from a fire in the night,
His arms were a ship with its sails full of light.
The wind called his name as it hurried on by,
And whispered, "Come higher, come up to the sky."

The sun was a king on a throne made of gold,
Who smiled at a boy who was foolish and bold.
The wax wept its tears and the feathers fell free,
And soft as a song he returned to the sea.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(1, 'Simile', 'Metaphor', 'Personification', 'Rhyme'),
          prompt: '"He rose like a spark from a fire in the night." Which figure of speech is this?', hint: 'Look for the word "like."',
          explanation: 'It is a simile, because it compares Icarus with a spark using the word "like."' },
        { type: 'multiple_choice', points: 2, data: choices(2, 'Simile', 'Metaphor', 'Personification', 'Rhythm'),
          prompt: '"The sun was a king on a throne made of gold." Which figure of speech is this?', hint: 'Is there a "like" or "as"?',
          explanation: 'It is a metaphor. The line says the sun was a king, without using "like" or "as."' },
        { type: 'enumeration', points: 1, data: { answers: [['wind', 'wind called his name'], ['wax', 'wax wept its tears'], ['sun', 'sun smiled']] },
          prompt: 'Name three things in the poem that are given human actions (personification).', hint: 'Who calls, who smiles and who weeps?',
          explanation: 'The wind calls and whispers, the sun smiles and the wax weeps. None of these can really do so.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'In each stanza, the first line rhymes with the second and the third rhymes with the fourth.', hint: 'Say the last word of each line aloud.',
          explanation: 'True. Night and light, by and sky, gold and bold, free and sea: the poem is written in rhyming couplets.' },
      ],
    },
    {
      attraction_key: 'treasure-island', title: 'The Island of Icaria', difficulty: 'medium',
      body: `Sailors who pass the island of Icaria still tell the tale. Some say Icarus was reckless, for he ignored every warning and never thought about the danger. Others are gentler. They remember how it feels to be confined, shut inside one small room for months, and they understand why a boy who was suddenly free could not resist the sky.

Daedalus was ingenious. Where other people saw only fallen feathers, he saw a way out. Yet his greatest invention brought him his deepest sorrow. For the rest of his life he mourned his son, weeping whenever he saw gulls above the water.

The old sailors end the tale with a piece of advice. Moderation, they say, is the best course: neither too high nor too low, neither too much nor too little.`,
      questions: [
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'reckless', right: 'not thinking about danger' }, { left: 'confined', right: 'shut inside a small space' },
          { left: 'ingenious', right: 'clever at inventing things' }, { left: 'mourned', right: 'felt deep sadness after a death' }] },
          prompt: 'Use the clues around each word to match it with its meaning.', hint: 'The meaning is often in the same sentence, after a comma.',
          explanation: 'The passage explains each word close by. For example, "confined" is followed by "shut inside one small room for months."' },
        { type: 'essay', points: 10, data: { min_words: 40, rubric: 'Correct meaning (3). Names the context clue (3). Own example that fits (4).' },
          prompt: 'What does "moderation" mean in the last paragraph? Say which words helped you, then give an example of moderation from your own life.',
          hint: 'Read what comes after the colon.',
          explanation: 'Moderation means avoiding extremes. The clue is "neither too high nor too low, neither too much nor too little." Any example that shows balance is good.' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Uses at least three of the words correctly (6). Ideas connect into one paragraph (4).' },
          prompt: 'Write a short paragraph about someone who takes a great risk. Use at least three of these words: reckless, confined, ingenious, mourned, moderation.',
          hint: 'Plan the story first, then look for places where the words fit.',
          explanation: 'A strong paragraph uses each word so that a reader who did not know it could guess its meaning.' },
      ],
    },
    {
      attraction_key: 'drama-theater', title: 'The Night Before', difficulty: 'hard',
      body: `CHARACTERS: DAEDALUS, an inventor. ICARUS, his son.

SETTING: A tower room on Crete, late at night. One lamp burns on a workbench.

(DAEDALUS sits with his back to the bed, testing a strap. ICARUS lies awake.)

ICARUS: Father? Is it finished?

DAEDALUS: (quickly covering the wings with a cloth) Go to sleep.

ICARUS: (sitting up) I will fly higher than the gulls. Higher than anyone!

DAEDALUS: (turning sharply) You will fly where I fly. Not one arm's length above me. Say it.

ICARUS: (rolling his eyes) Where you fly. I know. You have told me a hundred times.

(Silence. DAEDALUS crosses to the bed, kneels, and takes the boy's face in both hands.)

DAEDALUS: (softly) Then let this be a hundred and one.

(ICARUS laughs and lies down. DAEDALUS does not move until the lamp goes out.)`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(4, 'Father? Is it finished?', 'I will fly higher than the gulls.', 'Say it.', '(turning sharply)'),
          prompt: 'Which of these is a stage direction?', hint: 'Stage directions tell actors what to do. They are not spoken aloud.',
          explanation: '"(turning sharply)" is in parentheses and tells the actor how to move. The other three are lines of dialogue.' },
        { type: 'multiple_choice', points: 2, data: choices(2, 'Icarus wants to stay in the tower, but his father wants to leave.', 'Daedalus fears for his son, but Icarus does not take the danger seriously.', 'Daedalus wants the wings for himself.', 'Icarus is angry that the wings are not finished.'),
          prompt: 'What is the main conflict in this scene?', hint: 'What does each character want the other to understand?',
          explanation: 'Daedalus keeps repeating his warning because he is afraid. Icarus rolls his eyes and laughs. Their different views of the danger create the conflict.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'The stage directions show that Daedalus is more worried than he says aloud.', hint: 'Look at what he does in the last line.',
          explanation: 'True. He hides the wings, kneels to hold his son and does not move until the lamp goes out. He never says "I am afraid," but his actions do.' },
        { type: 'enumeration', points: 1, data: { answers: [['kneels', 'kneeling', 'kneels by the bed', 'kneel'], ['takes the boys face in both hands', 'holds his face', 'takes the boys face', 'holds his sons face', 'takes his face in both hands', 'holds the boys face']] },
          prompt: 'After the silence, Daedalus crosses to the bed. List the two actions he does next that show tenderness.', hint: 'Read the stage direction after the word "Silence."',
          explanation: 'He kneels, and he takes the boy\'s face in both hands. An actor can show love here without a single word. Now read the scene aloud with a partner and try it.' },
      ],
    },
  ],
}
