import sharp from 'sharp'

const MAX_IMAGE_WIDTH = 1000
const WEBP_QUALITY = 80
const MAX_ORIGINAL_SIZE = 5 * 1024 * 1024

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

export class UploadError extends Error {
  status: number
  constructor(message: string, status = 400) {
    super(message)
    this.status = status
  }
}

export async function fileToDataUri(file: File): Promise<string> {
  if (!file) throw new UploadError('No file provided')

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new UploadError('Invalid file type. Allowed: JPG, PNG, WebP, GIF, AVIF')
  }

  if (file.size > MAX_ORIGINAL_SIZE) {
    throw new UploadError('File too large. Max 5MB')
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  let processed = bytes

  try {
    if (file.type === 'image/gif') {
      processed = bytes
    } else {
      const buf = await sharp(bytes)
        .resize({ width: MAX_IMAGE_WIDTH, withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer()
      if (buf.length < bytes.length) processed = Buffer.from(buf)
    }
  } catch (error) {
    console.error('Image processing failed, using original:', error)
  }

  const outType = file.type === 'image/gif' ? 'image/gif' : 'image/webp'
  return `data:${outType};base64,${processed.toString('base64')}`
}
