import { ARACHNE_FULL } from './arachne-full.ts'
import { choices, type SeedStory } from './types.ts'

export const ARACHNE: SeedStory = {
  title: 'The Weaver Who Challenged a Goddess',
  author: 'Retold from Greek myth',
  summary: 'Arachne is the best weaver in the land, and she wants everyone to know it. Then an old woman comes to her door with a warning.',
  cover_url: '/levels/arachne.svg',
  full_text: ARACHNE_FULL,
  passages: [
    {
      attraction_key: 'story-castle', title: 'The Girl at the Loom', difficulty: 'medium',
      body: `Arachne was not a princess. Her father dyed wool for a living, and his hands were always purple to the wrist. But when Arachne sat at her loom, people walked for days to watch. Her birds seemed ready to sing. Her rivers seemed to move. Even the nymphs left their streams and stood in her doorway, dripping on the floor.

"Athena herself must have taught you," a visitor said one day.

Arachne stopped weaving. "No one taught me," she said. "I learned in this room, with my father's leftover thread, while other children slept. Why should a goddess have the praise for my work? Let her come and weave against me. If I lose, she may do what she likes with me."

The room went silent. A cup fell over, and nobody picked it up.

That evening an old woman with white hair came to the door, leaning on a stick. "Take some advice from someone who has lived a long time," she said. "Be the best weaver among people. But ask the goddess to forgive your words. She will, if you ask."

Arachne did not look up from her thread. "Keep your advice for your daughters," she said. "If Athena is so great, why does she not come herself?"

"She has," said the old woman, and the stick in her hand became a spear.`,
      questions: [
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Takes a clear position (3). Uses two details about her life or words (4). Considers the other side (3).' },
          prompt: 'Is Arachne proud, or is she only being honest about her hard work? Support your opinion with at least two details from the passage.',
          hint: 'Look at how she learned to weave, and also at how she speaks to the old woman.',
          explanation: 'Both sides can be argued. She really did learn alone with leftover thread, so she deserves praise. But she also insults a stranger and dares a goddess. A strong answer weighs both.' },
        { type: 'essay', points: 10, data: { min_words: 40, rubric: 'States the main idea (4). Explains the meaning of the last line (4). Complete sentences (2).' },
          prompt: 'Explain what happens in the last line of the passage. How does it change the way you understand the old woman\'s advice?',
          hint: 'Who is the old woman really?',
          explanation: 'The old woman is Athena in disguise. This means that her advice was a real chance to be forgiven, offered by the goddess herself, and Arachne threw it away.' },
      ],
    },
    {
      attraction_key: 'plot-twist-coaster', title: 'The Contest', difficulty: 'hard',
      body: `Two looms were set up side by side. Athena and Arachne sat down, and their hands began to fly.

Athena wove the gods on their golden thrones, calm and powerful. In each corner she put a small picture of a person who had challenged them and been punished. It was one last warning.

Arachne saw it, and she did not stop. She wove the gods too, but not on thrones. She showed them lying, cheating and playing cruel tricks on ordinary people. Every stitch was perfect. Every story was true.

When the sun went down, both cloths were finished. Athena leaned close to Arachne's work. She searched it from edge to edge for one mistake. There was none.

Then the goddess was angry, not because the cloth was bad but because it was beautiful. She tore it from top to bottom. She struck Arachne on the forehead with her wooden shuttle, once, twice, three times.

Arachne could not bear the shame. She ran from the room, wishing only to disappear. When Athena saw her despair, her anger turned to pity. "Live," she said, "and go on weaving." She sprinkled Arachne with the juice of a magic herb. The girl's body grew small and round. Her fingers became long, thin legs.

She is weaving still. Look in the corner of any quiet room. The Greeks named all spiders after her.`,
      questions: [
        { type: 'sequencing', points: 1, data: { items: ['Athena weaves the gods on golden thrones.', 'Arachne weaves the cruel tricks of the gods.', 'Athena searches the cloth for a mistake.', 'Athena tears the cloth.', 'Arachne is changed into a spider.'] },
          prompt: 'Put these events in the order they happen.', hint: 'What does Athena do before she becomes angry?',
          explanation: 'Both weave, then Athena inspects the cloth. Because she cannot find a mistake, she tears it. Only after that does she feel pity and change Arachne.' },
        { type: 'multiple_choice', points: 2, data: choices(2, 'Two looms are set up side by side.', 'Athena finds no mistake and tears the cloth.', 'Athena weaves a warning in each corner.', 'The Greeks name spiders after Arachne.'),
          prompt: 'Which event is the climax of the story?', hint: 'Where is the tension highest?',
          explanation: 'All the tension of the contest leads to the moment when Athena judges the cloth. Her anger decides what happens to Arachne.' },
        { type: 'multiple_choice', points: 2, data: choices(4, 'Arachne made too many mistakes.', 'The cloth was torn before the contest.', 'Arachne refused to weave.', 'The cloth was perfect, and it showed the gods in a bad light.'),
          prompt: 'Why was Athena angry about the cloth?', hint: 'Reread the sentence that begins "Then the goddess was angry."',
          explanation: 'The text says she was angry "not because the cloth was bad but because it was beautiful." It also told true stories that shamed the gods.' },
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'Rising action', right: 'Both weavers work until sunset.' },
          { left: 'Climax', right: 'Athena destroys the perfect cloth.' },
          { left: 'Falling action', right: 'Arachne runs away and Athena feels pity.' },
          { left: 'Resolution', right: 'Arachne lives on, weaving as a spider.' }] },
          prompt: 'Match each part of the plot with what happens in it.', hint: 'Falling action comes right after the climax.',
          explanation: 'The weaving builds tension, the tearing releases it, Athena\'s pity follows, and the spider\'s web shows how things are now.' },
      ],
    },
    {
      attraction_key: 'mystery-manor', title: 'What the Father Saw', difficulty: 'medium',
      body: `Idmon came home from the dye works after dark. The door of his daughter's workroom was open, and the lamp was out. That had never happened before.

He stood and let his eyes get used to the dark. Two looms. His daughter owned only one. On the first hung a cloth so bright that it seemed to light the wall. On the second there was nothing but torn threads, and more lay on the floor. Beside them was a wooden shuttle, finer than any he had ever seen, with an owl carved into the handle.

"Arachne?" he called.

No one answered. Her sandals were by the stool. Her shawl was on its hook. Outside, the neighbors had shut their windows, though the night was warm.

Idmon knelt and gathered up the torn pieces. He had dyed this thread himself. He laid the scraps edge to edge on the floor, the way you might put together a broken plate, and slowly a picture appeared. He looked at it for a long time. Then he whispered, "Oh, my brave, foolish girl."

Something moved above him. In the corner of the ceiling, a very small spider was beginning a web. Idmon reached for the broom. Then he saw how carefully she worked, and he put it down again.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(3, 'At noon, in the market', 'At sunrise, beside a stream', 'On a warm night, in a workroom', 'In winter, inside a temple'),
          prompt: 'When and where does this scene take place?', hint: 'Find the words that tell about time and weather.',
          explanation: 'Idmon comes home "after dark," stands in "his daughter\'s workroom," and "the night was warm."' },
        { type: 'multiple_choice', points: 2, data: choices(1, 'The owl carved into the handle of the shuttle', 'The sandals by the stool', 'The shawl on its hook', 'The lamp that was out'),
          prompt: 'Which clue shows that Athena had been in the room?', hint: 'Which animal belongs to Athena?',
          explanation: 'The owl is the symbol of Athena, and the shuttle is finer than any Idmon has seen. It must be hers.' },
        { type: 'true_false', points: 2, data: { correct: false },
          prompt: 'Arachne probably went out for a walk.', hint: 'What did she leave behind?',
          explanation: 'False. Her sandals and shawl are still there. Together with the torn cloth, these clues show that something strange has happened.' },
        { type: 'enumeration', points: 1, data: { answers: [['brave'], ['foolish']] },
          prompt: 'Which two words does Idmon use to describe his daughter?', hint: 'Look at what he whispers.',
          explanation: 'He calls her "brave" and "foolish." He understands both sides of her character: her courage in telling the truth, and the danger she ignored.' },
        { type: 'multiple_choice', points: 2, data: choices(2, 'He is afraid of spiders.', 'The careful work reminds him of his daughter.', 'The broom is broken.', 'He is too tired to clean.'),
          prompt: 'Why does Idmon put the broom down?', hint: 'What does he notice about the spider?',
          explanation: 'He sees "how carefully she worked." The writer calls the spider "she," and lets us guess that he half recognizes his daughter.' },
      ],
    },
    {
      attraction_key: 'poetry-carousel', title: 'The Spider\'s Song', difficulty: 'medium',
      body: `My loom is a corner, my thread is my own,
I work through the midnight, unthanked and alone.
The moonlight comes creeping to sit by my side,
And hangs on my weaving like pearls on a bride.

The morning may break it, the broom and the rain
May laugh at my labor. I start it again.
My pride was a fire, and it burned down my name,
But still I am weaving, and still it's the same.`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(2, 'Simile', 'Metaphor', 'Personification', 'Rhyme'),
          prompt: '"My pride was a fire." Which figure of speech is this?', hint: 'The line says that one thing IS another.',
          explanation: 'It is a metaphor. Pride is called a fire, which tells us that it was strong and that it destroyed something.' },
        { type: 'multiple_choice', points: 2, data: choices(3, '"My loom is a corner"', '"I start it again"', '"like pearls on a bride"', '"still I am weaving"'),
          prompt: 'Which words from the poem are part of a simile?', hint: 'Look for "like" or "as."',
          explanation: 'The moonlight on the web is compared with pearls on a bride, using the word "like."' },
        { type: 'enumeration', points: 1, data: { answers: [['moonlight', 'moon'], ['broom'], ['rain']] },
          prompt: 'Name three things in the poem that behave like people.', hint: 'One sits beside the spider. Two of them laugh.',
          explanation: 'The moonlight comes to sit by her side, and the broom and the rain laugh at her labor. This is personification.' },
        { type: 'multiple_choice', points: 2, data: choices(4, 'She has given up weaving.', 'She hates the moonlight.', 'She is waiting for the broom.', 'She keeps going, even when her work is destroyed.'),
          prompt: 'What does the poem tell us about the speaker?', hint: 'What does she do after the web is broken?',
          explanation: '"I start it again" shows that she does not give up. She has lost her name, but not her art.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'The speaker of this poem is a spider.', hint: 'Read the title, then the first line.',
          explanation: 'True. The title names the spider, and her loom is a corner. She is Arachne, after the change.' },
      ],
    },
    {
      attraction_key: 'treasure-island', title: 'Words from the Web', difficulty: 'hard',
      body: `When scientists needed a name for spiders and their relatives, they looked to an old story. They called them arachnids, after Arachne, the weaver who dared to compete with Athena.

The Greeks had a word for the fault that ruined her: hubris. Hubris is more than ordinary pride. It is the dangerous kind, the kind that makes people believe they are equal to the gods. In myth after myth, a mortal, a human being who must one day die, forgets this limit and pays for it.

But not every reader blames Arachne. Some admire her audacity, the bold courage it took to speak when everyone else was silent. They point out that her tapestry, the picture she wove in colored thread, was flawless. Even the goddess could not find a single mistake in it.`,
      questions: [
        { type: 'matching', points: 1, data: { pairs: [
          { left: 'hubris', right: 'dangerous, excessive pride' }, { left: 'mortal', right: 'a human being who must die' },
          { left: 'audacity', right: 'bold courage' }, { left: 'tapestry', right: 'a picture woven in thread' }, { left: 'flawless', right: 'without a single mistake' }] },
          prompt: 'Use context clues to match each word with its meaning.', hint: 'The writer explains each word in the same sentence or the next one.',
          explanation: 'The passage defines its own words. For example, a mortal is "a human being who must one day die," and a flawless work has not "a single mistake."' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Explains the difference (4). Gives an example of each (4). Complete sentences (2).' },
          prompt: 'In your own words, explain the difference between pride and hubris. Give one example of each from real life or from a story you know.',
          hint: 'Being proud of good work is not a fault. When does pride become dangerous?',
          explanation: 'Pride can be healthy, such as being glad of a good grade. Hubris is pride that ignores limits and other people, such as refusing every warning because you think you cannot fail.' },
        { type: 'essay', points: 10, data: { min_words: 50, rubric: 'Uses at least three of the words correctly (6). Ideas connect into one paragraph (4).' },
          prompt: 'Write a short paragraph about a person who is brave enough to say something unpopular. Use at least three of these words: hubris, mortal, audacity, tapestry, flawless.',
          hint: 'Decide first whether your character is right or wrong.',
          explanation: 'A strong paragraph uses each word so that its meaning is clear from the sentence around it.' },
      ],
    },
    {
      attraction_key: 'drama-theater', title: 'The Warning', difficulty: 'hard',
      body: `CHARACTERS: ARACHNE, a young weaver. OLD WOMAN. NEIGHBOR.

SETTING: Arachne's workroom. A loom stands in the center. Evening light comes through the door.

(ARACHNE is weaving. NEIGHBOR folds and refolds the same piece of cloth.)

NEIGHBOR: (in a low voice) They are talking about you at the well. They say you called Athena a coward.

ARACHNE: (not stopping) I said she should come and weave. If that makes her a coward, I did not choose the word.

NEIGHBOR: (glancing at the door) Please. Say you were joking.

ARACHNE: (stopping at last, holding up her cut and blistered fingers) Does this look like a joke?

(OLD WOMAN appears in the doorway. Neither of them heard her come.)

OLD WOMAN: (kindly) You have worked hard, child. No one denies it. Ask the goddess to forgive you, and you will keep everything you have.

(Pause. ARACHNE looks at the cloth, then at her hands. For a moment it seems that she will agree.)

ARACHNE: (turning back to the loom) I have nothing to be sorry for.

(The NEIGHBOR drops the cloth. The evening light turns gold, then white.)`,
      questions: [
        { type: 'multiple_choice', points: 2, data: choices(3, 'Arachne and the neighbor both want the same cloth.', 'The old woman wants to learn to weave.', 'Arachne believes she is right, while the others want her to apologize.', 'The neighbor is jealous of Arachne.'),
          prompt: 'What is the main conflict in this scene?', hint: 'What do both visitors ask Arachne to do?',
          explanation: 'The neighbor and the old woman both ask her to take back her words. Arachne refuses, because she believes she has done nothing wrong.' },
        { type: 'true_false', points: 2, data: { correct: true },
          prompt: 'The stage directions show that the neighbor is nervous.', hint: 'Look at what the neighbor does with the cloth, the voice and the eyes.',
          explanation: 'True. The neighbor folds the same cloth again and again, speaks in a low voice and glances at the door.' },
        { type: 'multiple_choice', points: 2, data: choices(1, 'She almost changes her mind.', 'She falls asleep.', 'She does not hear the old woman.', 'She recognizes Athena.'),
          prompt: 'What happens inside Arachne during the pause?', hint: 'Read the sentence that begins "For a moment."',
          explanation: 'The stage direction says that "for a moment it seems that she will agree." The pause lets the audience hope before she refuses.' },
        { type: 'enumeration', points: 1, data: { answers: [['arachne'], ['old woman', 'athena'], ['neighbor', 'neighbour']] },
          prompt: 'Name the three characters in this scene.', hint: 'They are listed at the top of the script.',
          explanation: 'Arachne, the Old Woman and the Neighbor. Act it out in groups of three, and decide how long the pause should last.' },
        { type: 'multiple_choice', points: 2, data: choices(2, '(not stopping)', 'Please. Say you were joking.', '(kindly)', 'A loom stands in the center.'),
          prompt: 'Which of these is a line of dialogue?', hint: 'Dialogue is what a character says aloud.',
          explanation: 'The neighbor speaks this line. The others tell the actors what to do or describe the setting.' },
      ],
    },
  ],
}
