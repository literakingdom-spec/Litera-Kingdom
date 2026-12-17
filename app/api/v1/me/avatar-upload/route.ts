import { ApiError, forStudent } from '@/lib/api'
import { signUpload } from '@/lib/cloudinary'

export const POST = forStudent(async () => {
  const upload = signUpload('avatars')
  if (!upload) throw new ApiError(503, 'Photo uploads are not set up yet. Choose one of the avatars.', 'uploads_off')
  return upload
})
