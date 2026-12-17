import imageCompression from 'browser-image-compression'
import type { MediaAsset } from '../types/site'
import { createId } from '../db/storage'

export interface ImageOptimizeResult {
  asset: MediaAsset
  originalKb: number
  optimizedKb: number
  savedPercent: number
  uploadedToCloudinary: boolean
}

function readDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      const dims = { width: img.naturalWidth || 800, height: img.naturalHeight || 600 }
      URL.revokeObjectURL(url)
      resolve(dims)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ width: 800, height: 600 })
    }
    img.src = url
  })
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('No se pudo leer la imagen optimizada'))
    reader.readAsDataURL(blob)
  })
}

async function uploadToCloudinary(
  blob: Blob,
  cloudName: string,
  uploadPreset: string,
): Promise<string> {
  const formData = new FormData()
  formData.append('file', blob, 'optimized.webp')
  formData.append('upload_preset', uploadPreset)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName.trim())}/image/upload`,
    {
      method: 'POST',
      body: formData,
    },
  )

  if (!response.ok) {
    throw new Error(`Cloudinary respondió con código ${response.status}`)
  }

  const data = (await response.json()) as { secure_url?: string }
  if (!data.secure_url) {
    throw new Error('Cloudinary no devolvió secure_url')
  }
  return data.secure_url
}

export async function optimizeAndPrepareImage(
  file: File,
  altFallback: string,
  options?: {
    maxWidthOrHeight?: number
    maxSizeMB?: number
    cloudinaryCloudName?: string
    cloudinaryUploadPreset?: string
  },
): Promise<ImageOptimizeResult> {
  const originalKb = Math.max(1, Math.round(file.size / 1024))
  const isSvg = file.type === 'image/svg+xml'

  let processedBlob: Blob = file

  if (!isSvg) {
    try {
      processedBlob = await imageCompression(file, {
        maxSizeMB: options?.maxSizeMB ?? 0.18,
        maxWidthOrHeight: options?.maxWidthOrHeight ?? 1400,
        useWebWorker: true,
        fileType: 'image/webp',
        initialQuality: 0.82,
      })
    } catch {
      processedBlob = file
    }
  }

  const optimizedKb = Math.max(1, Math.round(processedBlob.size / 1024))
  const savedPercent = Math.max(
    0,
    Math.round(((originalKb - optimizedKb) / Math.max(1, originalKb)) * 100),
  )
  const dims = await readDimensions(processedBlob)

  let url = ''
  let uploadedToCloudinary = false

  if (
    options?.cloudinaryCloudName?.trim() &&
    options?.cloudinaryUploadPreset?.trim()
  ) {
    try {
      url = await uploadToCloudinary(
        processedBlob,
        options.cloudinaryCloudName,
        options.cloudinaryUploadPreset,
      )
      uploadedToCloudinary = true
    } catch {
      url = await blobToDataUrl(processedBlob)
    }
  } else {
    url = await blobToDataUrl(processedBlob)
  }

  const cleanAlt =
    altFallback.trim() ||
    file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ')

  return {
    asset: {
      id: createId('img'),
      url,
      alt: cleanAlt,
      width: dims.width,
      height: dims.height,
      sizeKb: optimizedKb,
    },
    originalKb,
    optimizedKb,
    savedPercent,
    uploadedToCloudinary,
  }
}
