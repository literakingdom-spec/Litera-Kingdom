import { PERSEPHONE_FULL } from './persephone-full.ts'
import { choices, type SeedStory } from './types.ts'

export const PERSEPHONE: SeedStory = {
  title: 'Persephone and the Six Seeds',
  author: 'Retold from Greek myth',
  summary: 'When the goddess of spring is carried off to the Underworld, her mother stops every plant on earth from growing. Six small seeds decide what happens next.',
  cover_url: '/levels/persephone.svg',
  full_text: PERSEPHONE_FULL,
  passages: [
    {
      attraction_key: 'story-castle', title: 'The Field of Flowers', difficulty: 'easy',
      body: `Demeter, goddess of the harvest, had one daughter, and she loved her more than all the wheat in the world. Wherever Persephone walked, flowers opened. Wherever she laughed, birds came to listen.

One morning Persephone wandered far from her friends, following a flower she had never seen before. It had a hundred blossoms on a single stem. She took hold of it and pulled. The ground shook. A crack ran through the meadow, and out of the darkness came a golden chariot drawn by black horses. Hades, king of the Underworld, caught her by the wrist. Before she could call out twice, the earth had closed above them.

Demeter heard the first cry. For nine days she searched with a torch in each hand. She did not eat, or sleep, or comb her hair. And as she searched, she forgot the fields. The wheat bent down and died. The apples fell before they were ripe. People looked up at the grey sky and wondered what they had done wrong.`,
      questions: [
        { type: 'essay', points: 10, data: { min_words: 40, rubric: 'States a theme as a full sentence (4). Supports it with two events from the passage (4). Complete sentences (2).' },
          prompt: 'What theme about love or loss does this passage show? Support your answer with two events from the story.',
          hint: 'A theme is a lesson about life. Finish this sentence: "When people lose someone they love, ..."',
          explanation: 'One good theme is that grief can reach far beyond the person who feels it. Demeter searches for nine days without rest, and because she forgets the fields, everyone goes hungry.' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Takes a clear position (3). Uses evidence from the passage (4). Considers the people who suffer (3).' },
          prompt: 'The people "wondered what they had done wrong." Was it fair of Demeter to forget the fields? Explain your opinion using details from the passage.',
          hint: 'Think about what Demeter is feeling, and also about who pays for it.',
          explanation: 'You may agree or disagree with Demeter. A strong answer shows that you understand her pain and also notices that innocent people are suffering because of it.' },
      ],
    },
    {
      attraction_key: 'plot-twist-coaster', title: 'The Bargain', difficulty: 'medium',
      body: `On the tenth day the Sun, who sees everything, told Demeter the truth. Her daughter was in the Underworld, and Zeus himself had allowed it.

Demeter went to her temple and shut the doors. "Nothing will grow," she said, "until I see my child." Snow fell for the first time. Rivers turned to ice. One by one, the smoke from the altars stopped rising, for hungry people have nothing to give to the gods.

At last Zeus grew worried. He sent Hermes, the messenger, down to the land of the dead. "Let her go," said Hermes, "or there will be no one left alive on earth."

Hades bowed his head. He called for his chariot. But as Persephone climbed in, he held out a pomegranate, split open and shining like a box of rubies. She had eaten nothing since the day she was taken. Without thinking, she ate six seeds.

It was the oldest law of all: whoever eats the food of the Underworld belongs to it.

Demeter wept when she heard. Then Zeus made his judgment. For six months of every year, one for each seed, Persephone would live below with Hades. For the other six she would come home. When she leaves, her mother grieves and the leaves fall. When she returns, the whole earth blooms.`,
      questions: [
        { type: 'sequencing', points: 1, data: { items: ['The Sun tells Demeter where her daughter is.', 'Demeter stops everything from growing.', 'Zeus sends Hermes to the Underworld.', 'Persephone eats six pomegranate seeds.', 'Zeus divides the year in two.'] },
          prompt: 'Put these events in the order they happen.', hint: 'Zeus acts only after something makes him worried.',
          explanation: 'Demeter learns the truth and stops the harvest. That forces Zeus to send Hermes. The seeds are eaten just as Persephone is leaving, so Zeus must divide the year.' },
        { type: 'multiple_choice', points: 2, data: choices(4, 'Snow falls for the first time.', 'Hermes travels to the land of the dead.', 'Demeter shuts the doors of her temple.', 'Persephone eats the six seeds.'),
          prompt: 'Which event is the turning point (climax) of the story?', hint: 'After which event can Persephone no longer go home for good?',
          explanation: 'She was about to be free. Eating the seeds changes everything, because now she belongs partly to the Underworld.' },
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'Exposition', right: 'Demeter learns where her daughter has gone.' },
          { left: 'Rising action', right: 'The earth freezes and Zeus sends Hermes.' },
          { left: 'Climax', right: 'Persephone eats the food of the Underworld.' },
          { left: 'Resolution', right: 'The year is shared, and the seasons begin.' }] },
          prompt: 'Match each part of the plot with what happens in it.', hint: 'The resolution explains how things are from then on.',
          explanation: 'The story starts with the truth, builds as the earth freezes, turns when the seeds are eaten and ends with the seasons we know.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'This story explains why the seasons change.', hint: 'Reread the last paragraph.',
          explanation: 'True. The Greeks told it to explain why plants die for part of the year and then grow again.' },
      ],
    },
    {
      attraction_key: 'mystery-manor', title: 'The Silent Queen', difficulty: 'medium',
      body: `There was no morning in the house of Hades. Lamps burned along the black halls, and the only sound was the slow river beyond the gates.

Persephone sat at a long table. In front of her were honey cakes, figs and cold sweet water. She had not touched them. She had counted the lamps instead. There were two hundred and twelve.

"You are not eating," said the king. He stood at the far end of the room, as he always did, and he did not come closer.

"No," she said.

He looked at the cakes, then at the floor. "There is a garden," he said at last. "Nothing in it is alive. I had the trees cut from silver. I thought..." He did not finish. He put a small iron key on the table, slid it toward her and left the room.

Persephone waited until his footsteps were gone. Then she picked up the key. In the silver garden she knelt, scraped at the hard ground with her fingers and pushed something small and brown into it. She had carried it in her closed hand since the meadow.

The next day, when the king passed the garden, he stopped. Between two silver trees stood a single green leaf.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(1, 'The palace of Hades, in the Underworld', 'The temple of Demeter, in winter', 'A meadow near the sea', 'The home of Zeus, on Mount Olympus'),
          prompt: 'Where does this scene take place?', hint: 'Look at the first paragraph. Where is there no morning?',
          explanation: 'The text names "the house of Hades." There is no morning, and a slow river runs beyond the gates.' },
        { type: 'multiple_choice', points: 2, data: choices(3, 'cruel and loud', 'cheerful and careless', 'lonely and unsure of himself', 'greedy and proud'),
          prompt: 'Which words best describe Hades in this scene?', hint: 'Watch where he stands, and notice the sentence he cannot finish.',
          explanation: 'He keeps his distance, looks at the floor and cannot finish his sentence. These details show a lonely person who does not know what to say.' },
        { type: 'true_false', points: 2, data: { correct: false },
          prompt: 'Persephone does not eat because she does not like the food.', hint: 'What else has she refused to do since she arrived?',
          explanation: 'False. The food is sweet and good. Refusing it is her way of saying that she does not accept being there.' },
        { type: 'enumeration', points: 1, data: { answers: [['honey cakes', 'honey cake', 'cakes', 'cake'], ['figs', 'fig'], ['water', 'cold water', 'sweet water', 'cold sweet water']] },
          prompt: 'List the three things on the table that Persephone did not touch.', hint: 'Reread the second paragraph.',
          explanation: 'Honey cakes, figs and cold sweet water were in front of her. She counted the lamps instead.' },
        { type: 'multiple_choice', points: 2, data: choices(2, 'The king planted it for her.', 'Persephone planted a seed she had brought from the meadow.', 'It was cut from silver.', 'Hermes left it there.'),
          prompt: 'How did the green leaf come to be in the garden?', hint: 'What had she carried in her closed hand?',
          explanation: 'She pushed "something small and brown" into the ground, carried from the meadow. The next day there is a leaf, so it must have been a seed.' },
      ],
    },
    {
      attraction_key: 'poetry-carousel', title: 'When She Comes Home', difficulty: 'medium',
      body: `The winter is an old man, bent and grey,
Who shuffles down the road and will not stay.
The frozen river holds its breath to hear
A footstep like a whisper, drawing near.

She climbs into the sunlight, and the ground
Wakes up and throws its blossoms all around.
The hills are green as emeralds in the sun.
The fields stand up and stretch, for spring has come.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(2, 'Simile', 'Metaphor', 'Rhyme', 'Dialogue'),
          prompt: '"The winter is an old man, bent and grey." Which figure of speech is this?', hint: 'Does the line use "like" or "as"?',
          explanation: 'It is a metaphor. Winter is called an old man directly, without "like" or "as."' },
        { type: 'multiple_choice', points: 2, data: choices(1, 'Simile', 'Metaphor', 'Personification', 'Rhythm'),
          prompt: '"The hills are green as emeralds in the sun." Which figure of speech is this?', hint: 'Look at the word before "emeralds."',
          explanation: 'It is a simile, because it compares the hills with emeralds using "as."' },
        { type: 'enumeration', points: 1, data: { answers: [['river', 'frozen river'], ['ground', 'the ground wakes up', 'earth'], ['fields', 'field']] },
          prompt: 'Name three parts of the land that act like people in this poem.', hint: 'One holds its breath, one wakes up, and some stretch.',
          explanation: 'The river holds its breath, the ground wakes up and throws blossoms, and the fields stand up and stretch. This is personification.' },
        { type: 'multiple_choice', points: 2, data: choices(4, 'An old man walking home', 'Someone planting a garden', 'A storm over the hills', 'Persephone returning to the earth'),
          prompt: 'Whose footstep is the river waiting to hear?', hint: 'Who "climbs into the sunlight"? Where is she climbing from?',
          explanation: 'She climbs up from the Underworld, and spring begins. The footstep belongs to Persephone.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'The words "grey" and "stay" rhyme.', hint: 'Say them aloud.',
          explanation: 'True. They end with the same sound, and so do "hear" and "near."' },
      ],
    },
    {
      attraction_key: 'treasure-island', title: 'The Fruit of the Underworld', difficulty: 'medium',
      body: `The pomegranate is a peculiar fruit. Unlike an apple or a pear, it hides hundreds of red seeds behind a thick, leathery skin. The ancient Greeks found it so strange that they gave it a place in one of their most famous myths.

In the story, Persephone is abducted, or taken away by force, and becomes a captive who is not allowed to leave. She is famished after many days without a single bite, so she finally accepts a few seeds. That small mistake has a permanent result. It can never be undone, and it lasts for as long as the world does.

Even today, some Greek families smash a pomegranate on the doorstep at New Year. The more seeds that scatter, flying in every direction across the floor, the more good luck the year will bring.`,
      questions: [
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'peculiar', right: 'strange or unusual' }, { left: 'abducted', right: 'taken away by force' },
          { left: 'famished', right: 'extremely hungry' }, { left: 'permanent', right: 'lasting forever' }, { left: 'scatter', right: 'to spread in many directions' }] },
          prompt: 'Use context clues to match each word with its meaning.', hint: 'Look for the explanation near each word, often after a comma.',
          explanation: 'Each word is explained close by. "Famished" comes with "many days without a single bite," and "permanent" with "It can never be undone."' },
        { type: 'essay', points: 10, data: { min_words: 40, rubric: 'Explains the meaning of captive (3). Quotes the clue words (3). Compares the two kinds of people (4).' },
          prompt: 'What is a "captive"? Tell which words in the passage helped you. Then explain how a captive is different from a guest.',
          hint: 'Read the words that come right after "captive."',
          explanation: 'A captive is a person who is "not allowed to leave." A guest is welcome to stay but is also free to go.' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Uses at least three of the words correctly (6). Ideas connect into one paragraph (4).' },
          prompt: 'Write a short paragraph about a small decision that had a big result. Use at least three of these words: peculiar, abducted, captive, famished, permanent, scatter.',
          hint: 'It can be a true story or one that you make up.',
          explanation: 'A strong paragraph uses each word in a way that shows its meaning, just as the passage does.' },
      ],
    },
    {
      attraction_key: 'drama-theater', title: 'At the Gates', difficulty: 'hard',
      body: `CHARACTERS: HADES, king of the Underworld. PERSEPHONE. HERMES, messenger of the gods.

SETTING: The gates of the Underworld. A chariot waits. Grey light falls from far above.

HERMES: (checking the sky) We must go. Your mother has not eaten in a month. Neither has anyone else.

PERSEPHONE: (one foot on the chariot step, then stopping) Did you ask her to let me go, Hades? Or did they order you?

HADES: (after a long pause) They ordered me.

PERSEPHONE: (quietly) Thank you for telling the truth.

(HADES takes a pomegranate from his cloak. His hand is not steady.)

HADES: It is a long road. You should not travel hungry.

HERMES: (sharply, stepping between them) Persephone, do not...

(But she has already put the seeds in her mouth. HERMES covers his face. HADES stares at the fruit as if he has never seen it before.)

PERSEPHONE: (looking from one to the other) What? What have I done?`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(3, 'We must go.', 'They ordered me.', '(sharply, stepping between them)', 'What have I done?'),
          prompt: 'Which of these is a stage direction?', hint: 'It tells the actor what to do, and no one says it aloud.',
          explanation: '"(sharply, stepping between them)" tells the actor playing Hermes how to speak and move. The others are dialogue.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'Hermes knows something that Persephone does not.', hint: 'What does he try to say, and what does he do when he is too late?',
          explanation: 'True. He tries to stop her and then covers his face. He knows the law about eating the food of the Underworld, and she does not.' },
        { type: 'multiple_choice', points: 2, data: choices(1, 'He feels nervous or guilty about what he is doing.', 'He is cold.', 'He is angry with Hermes.', 'The fruit is too heavy.'),
          prompt: 'What does the stage direction "His hand is not steady" suggest about Hades?', hint: 'He knows what will happen if she eats.',
          explanation: 'Hades knows the law. His shaking hand lets the audience see a feeling that he does not put into words.' },
        { type: 'enumeration', points: 1, data: { answers: [['hades'], ['persephone'], ['hermes']] },
          prompt: 'Name the three characters in this scene.', hint: 'A script lists them at the start.',
          explanation: 'Hades, Persephone and Hermes are listed under CHARACTERS. Form a group of three and act the scene, following every stage direction.' },
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'Hermes', right: 'wants to bring her home before it is too late' },
          { left: 'Hades', right: 'does not want to be left alone' },
          { left: 'Persephone', right: 'wants to know the truth' }] },
          prompt: 'Match each character with what they want in this scene.', hint: 'Look at what each one asks, offers or tries to stop.',
          explanation: 'Conflict happens when characters want different things. Here all three wishes meet over one piece of fruit.' },
      ],
    },
  ],
}
