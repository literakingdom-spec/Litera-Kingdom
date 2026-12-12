import { open } from '@/lib/api'
import { getAttractions, getSettings } from '@/lib/content'
import { db } from '@/lib/db'
import { absolute } from '@/lib/progress'
import { AVATARS, listGrades } from '@/lib/students'

export const dynamic = 'force-dynamic'

/** Everything the app needs before anyone signs in. */
export const GET = open(async (_request, origin) => {
  const [grade_levels, attractions, scoring, ranks] = await Promise.all([
    listGrades(), getAttractions(), getSettings(), db()`select * from ranks order by number`,
  ])
  return {
    grade_levels,
    attractions: attractions.map((a) => ({
      ...a,
      image_url: absolute(a.image_url ?? `/attractions/${a.key}.svg`, origin),
      badge_url: absolute(`/badges/${a.key}.svg`, origin),
    })),
    ranks: ranks.map(({ image_url, ...r }) => ({
      ...r, badge_url: absolute(image_url ?? `/ranks/${r.number}.svg`, origin),
    })),
    book_url: absolute('/ranks/book.svg', origin),
    champion_badge_url: absolute('/badges/literature-champion.svg', origin),
    map_url: absolute('/kingdom-map.svg', origin),
    logo_url: absolute('/logo.jpg', origin),
    avatars: AVATARS.map((a) => absolute(a, origin)),
    scoring,
  }
})
