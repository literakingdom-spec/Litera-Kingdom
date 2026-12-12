import type { Metadata } from 'next'
import Link from 'next/link'
import { addSamples, createStory, moveStory } from '@/app/actions'
import { Head } from '@/components/bits'
import { StoryForm } from '@/components/content-forms'
import { FormButtons, Modal } from '@/components/modal'
import { ActionButton, ActionForm } from '@/components/ui'
import { requireTeacher } from '@/lib/auth'
import { getAttractions } from '@/lib/content'
import { db } from '@/lib/db'
import { listGrades } from '@/lib/students'

export const metadata: Metadata = { title: 'Stories' }

export default async function Stories({ searchParams }: { searchParams: Promise<{ attraction?: string }> }) {
  await requireTeacher()
  const { attraction } = await searchParams
  const [attractions, stories, grades] = await Promise.all([
    getAttractions(),
    db()`select s.id, s.title, s.author, s.summary, s.grade_level_id, s.cover_url, s.status, s.full_text <> '' as has_full_text, g.name as grade,
        (select count(*)::int from questions q join passages p on p.id = q.passage_id where p.story_id = s.id) as questions,
        (select count(*)::int from passages p where p.story_id = s.id and p.body <> ''
           and exists (select 1 from questions q where q.passage_id = p.id)) as ready
      from stories s left join grade_levels g on g.id = s.grade_level_id order by s.position, s.created_at`,
    listGrades(),
  ])
  const zone = attractions.find((a) => a.key === attraction)
  return (
    <div className="stack">
      <Head title={zone ? `${zone.name}: choose a story` : 'Stories'} back={zone && ['/stories', 'All stories']}>
        <p>{zone ? `${zone.focus}. Each story has one passage here.`
          : 'Each story is a package of six passages, one per attraction. The order here is the level order in the app.'}</p>
        {!zone && (
          <Modal className="btn primary" label="Add story" title="Add a story">
            <ActionForm action={createStory}>
              <label className="field">Title<input name="title" required maxLength={200} /></label>
              <label className="field">Author or source<input name="author" maxLength={200} /></label>
              <p className="small muted">Next you add its picture, the whole story and the six passages. Students see nothing until you publish it.</p>
              <FormButtons>Add story</FormButtons>
            </ActionForm>
          </Modal>
        )}
      </Head>
      <section className="panel">
        {stories.length === 0 ? (
          <div className="stack-s">
            <h2>No stories yet</h2>
            <p>Start from three finished stories, with a matching pretest and posttest. You can edit or delete any of them.</p>
            <div><ActionButton className="btn primary" action={addSamples}>Add the sample stories</ActionButton></div>
          </div>
        ) : stories.map((s, i) => (
          <div className="story" key={s.id}>
            <img className="cover" src={s.cover_url ?? '/kingdom-map.svg'} alt="" />
            <div>
              <p className="small muted">Level {i + 1}{!s.cover_url && ' · no level picture yet'}</p>
              <h3><Link href={zone ? `/stories/${s.id}/${zone.key}` : `/stories/${s.id}`}>{s.title}</Link></h3>
              <p className="small muted">{[s.author, s.grade ?? 'Every grade level', `${s.questions} questions`].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="row">
              {s.status === 'published' ? <span className="tag good">Published</span> : <span className="tag warn">Draft, {s.ready} of 6 ready</span>}
              {!s.has_full_text && <span className="tag">No whole story yet</span>}
              {!zone && <>
                <Modal className="btn s" label="Edit" aria={`Edit ${s.title}`} title="Edit story details">
                  <StoryForm grades={grades.map((g) => ({ id: g.id, name: g.name }))}
                    story={{ id: s.id, title: s.title, author: s.author, summary: s.summary, grade_level_id: s.grade_level_id ?? '' }} />
                </Modal>
                <ActionButton action={moveStory.bind(null, s.id, true)} label={`Move ${s.title} up`}>↑</ActionButton>
                <ActionButton action={moveStory.bind(null, s.id, false)} label={`Move ${s.title} down`}>↓</ActionButton>
              </>}
            </div>
          </div>
        ))}
      </section>
    </div>
  )
}
