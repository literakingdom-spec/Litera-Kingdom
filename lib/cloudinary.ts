import 'server-only'
import { createHash, randomUUID } from 'node:crypto'

const env = () => ({
  cloud: process.env.CLOUDINARY_CLOUD_NAME,
  key: process.env.CLOUDINARY_API_KEY,
  secret: process.env.CLOUDINARY_API_SECRET,
})

export const cloudinaryReady = () => Object.values(env()).every(Boolean)

/** Permission for one image upload, sent straight from the browser or phone to Cloudinary. */
export function signUpload(folder: 'content' | 'avatars') {
  const { cloud, key, secret } = env()
  if (!cloud || !key || !secret) return null
  const fields = {
    allowed_formats: 'jpg,png,webp',
    folder: `litera-kingdom/${folder}`,
    public_id: randomUUID(),
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: folder === 'avatars' ? 'c_fill,g_face,h_512,w_512' : 'c_limit,h_1600,w_1600',
  }
  const toSign = Object.entries(fields).map(([k, v]) => `${k}=${v}`).join('&') // keys already alphabetical
  return {
    url: `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    fields: { ...fields, api_key: key, signature: createHash('sha1').update(toSign + secret).digest('hex') },
  }
}

/** Accepts only images from this project's Cloudinary account. */
export function isOurImage(url: string) {
  const { cloud } = env()
  return !!cloud && url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`)
}
