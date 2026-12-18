import { NextResponse } from 'next/server'
import { fileToDataUri, UploadError } from '@/lib/uploadImage'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const url = await fileToDataUri(file as File)
    return NextResponse.json({ url })
  } catch (error) {
    if (error instanceof UploadError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
