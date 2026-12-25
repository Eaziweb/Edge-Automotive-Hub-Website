import { v2 as cloudinary } from 'cloudinary'

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  )
}

export interface UploadResult {
  url: string
  publicId: string
  width?: number
  height?: number
}

export class CloudinaryNotConfiguredError extends Error {
  constructor() {
    super('Cloudinary is not configured')
    this.name = 'CloudinaryNotConfiguredError'
  }
}

export async function uploadImage(
  buffer: Buffer,
  options: { folder: string },
): Promise<UploadResult> {
  if (!isCloudinaryConfigured()) throw new CloudinaryNotConfiguredError()

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })

  const folder = ['edge-automotive-hub', options.folder]
    .filter(Boolean)
    .join('/')
    .replace(/[^a-zA-Z0-9/_-]/g, '')

  return new Promise<UploadResult>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
        transformation: [
          { width: 2200, height: 2200, crop: 'limit' },
          { quality: 'auto:good', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error('Upload failed'))
          return
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        })
      },
    )
    stream.end(buffer)
  })
}

export function isCloudinaryUrl(value: string) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  if (!cloudName) return value.startsWith('https://res.cloudinary.com/')
  return value.startsWith(`https://res.cloudinary.com/${cloudName}/`)
}
