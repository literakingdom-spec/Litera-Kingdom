import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteStory, setStoryStatus } from '@/app/actions'
import { Head } from '@/components/bits'
import { FullTextForm, LevelPicture, StoryForm } from '@/components/content-forms'
import { Modal } from '@/components/modal'
import { ActionButton } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { storyGaps } from '@/lib/content'
import { db } from '@/lib/db'
import { isUuid } from '@/lib/progress'
import { listGrades } from '@/lib/students'
import { paragraphs, wordCount } from '@/lib/text'

export default async function Story({ params }: { params: Promise<{ id: string }> }) {
  await requireTeacher()
  const { id } = await params
  if (!isUuid(id)) notFound()
  const sql = db()
  const [[story], zones, gaps, grades] = await Promise.all([
    sql`select s.*, (select count(*)::int from attempts t join passages p on p.id = t.passage_id where p.story_id = s.id) as attempts
        from stories s where id = ${id}`,
    sql`select a.*, p.title as passage_title, p.body <> '' as has_body,
          (select count(*)::int from questions q where q.passage_id = p.id) as questions
        from attractions a left join passages p on p.attraction_key = a.key and p.story_id = ${id} order by a.number`,
    storyGaps(sql, id), listGrades(),
  ])
  if (!story) notFound()
  const live = story.status === 'published'
  const whole = paragraphs(story.full_text)
  return (
    <div className="stack">
      <Head title={story.title} back={['/stories', 'Stories']}>
        <p>{live ? `Published, version ${story.version}. Phones download your changes the next time they go online.`
          : 'Draft. Only teachers can see this story.'}</p>
        <>
          <ActionButton className="btn danger" action={deleteStory.bind(null, id)}
            confirm={`Delete “${story.title}” for good?${story.attempts ? ` This also deletes ${story.attempts} student results. To keep them, unpublish instead.` : ''}`}>
            Delete story
          </ActionButton>
          {live
            ? <ActionButton className="btn" done="Story unpublished" action={setStoryStatus.bind(null, id, false)} confirm="Unpublish this story? It will leave the app the next time each phone syncs.">Unpublish</ActionButton>
            : <ActionButton className="btn primary" done="Story published" action={setStoryStatus.bind(null, id, true)}>Publish story</ActionButton>}
        </>
      </Head>
      {!live && gaps.length > 0 && (
        <div className="note warn"><strong>Before you can publish</strong><ul>{gaps.map((g) => <li key={g}>{g}</li>)}</ul></div>
      )}
      <div className="cols">
        <section className="panel stack-s">
          <div className="between">
            <h2>Story details</h2>
            <Modal className="btn s" label="Edit details" title="Edit story details">
              <StoryForm story={{ id, title: story.title, author: story.author, summary: story.summary, grade_level_id: story.grade_level_id ?? '' }}
                grades={grades.map((g) => ({ id: g.id, name: g.name }))} />
            </Modal>
          </div>
          <dl className="facts">
            <dt>Title</dt><dd>{story.title}</dd>
            <dt>Author or source</dt><dd>{story.author || 'Not given'}</dd>
            <dt>For</dt><dd>{grades.find((g) => g.id === story.grade_level_id)?.name ?? 'Every grade level'}</dd>
            <dt>Summary</dt><dd>{story.summary || 'No summary yet'}</dd>
          </dl>
        </section>
        <section className="panel stack-s">
          <h2>Level picture</h2>
          <LevelPicture id={id} value={story.cover_url ?? ''} />
        </section>
      </div>
      <section className="panel stack-s">
        <div className="between">
          <div>
            <h2>Whole story</h2>
            <p className="small muted num">{whole.length
              ? `${whole.length} ${whole.length === 1 ? 'paragraph' : 'paragraphs'}, ${wordCount(story.full_text).toLocaleString('en')} words. Students read it in the app, even offline.`
              : 'Students read it in the app, even offline. The questions use the six short passages below.'}</p>
          </div>
          <Modal className={whole.length ? 'btn s' : 'btn primary'} label={whole.length ? 'Edit whole story' : 'Add whole story'} title={`Whole story: ${story.title}`} width="64rem">
            <FullTextForm id={id} text={story.full_text} />
          </Modal>
        </div>
        {whole.length > 0 && (
          <div className="reader" tabIndex={0} role="region" aria-label="Whole story">{whole.map((p, i) => <p key={i}>{p}</p>)}</div>
        )}
      </section>
      <h2>Six passages</h2>
      <div className="six">
        {zones.map((z) => (
          <Link className="zone" key={z.key} href={`/stories/${id}/${z.key}`}>
            <img src={z.image_url ?? `/attractions/${z.key}.svg`} alt="" />
            <div>
              <h3>{z.name}</h3>
              <p className="small muted">{z.passage_title || (z.has_body ? 'Untitled passage' : 'No passage yet')}</p>
              <p className="row">
                <span className={`tag ${z.has_body && z.questions ? 'good' : 'warn'}`}>{z.questions} {z.questions === 1 ? 'question' : 'questions'}</span>
                <span className="tag">{z.essays ? 'Essays' : 'Auto-scored'}</span>
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
