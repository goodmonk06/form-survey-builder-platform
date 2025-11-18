/**
 * Storage Adapter Interface
 *
 * Abstraction for file storage (local, S3, etc.)
 * Enables file uploads in forms without hard-coding storage provider
 */

export interface StorageFile {
  filename: string
  mimetype: string
  size: number
  buffer: Buffer
}

export interface StorageResult {
  url: string
  key: string
  size: number
}

export interface IStorageAdapter {
  upload(file: StorageFile, path: string): Promise<StorageResult>
  delete(key: string): Promise<void>
  getSignedUrl(key: string, expiresIn?: number): Promise<string>
  exists(key: string): Promise<boolean>
}

/**
 * Local File System Storage Adapter (Development)
 */
export class LocalStorageAdapter implements IStorageAdapter {
  constructor(private basePath: string = '/tmp/uploads') {}

  async upload(file: StorageFile, path: string): Promise<StorageResult> {
    // In a real implementation, would write to filesystem
    const key = `${path}/${file.filename}`

    console.log('[LocalStorage] Upload:', {
      key,
      size: file.size,
      mimetype: file.mimetype,
    })

    return {
      url: `/uploads/${key}`,
      key,
      size: file.size,
    }
  }

  async delete(key: string): Promise<void> {
    console.log('[LocalStorage] Delete:', key)
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    return `/uploads/${key}?expires=${Date.now() + expiresIn * 1000}`
  }

  async exists(key: string): Promise<boolean> {
    // In real implementation, would check filesystem
    return true
  }
}

/**
 * S3-Compatible Storage Adapter (Production)
 */
export class S3StorageAdapter implements IStorageAdapter {
  constructor(
    private config: {
      bucket: string
      region: string
      accessKeyId: string
      secretAccessKey: string
      endpoint?: string
    }
  ) {}

  async upload(file: StorageFile, path: string): Promise<StorageResult> {
    const key = `${path}/${file.filename}`

    // In real implementation, would use AWS SDK
    console.log('[S3Storage] Upload:', {
      bucket: this.config.bucket,
      key,
      size: file.size,
    })

    return {
      url: `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}`,
      key,
      size: file.size,
    }
  }

  async delete(key: string): Promise<void> {
    console.log('[S3Storage] Delete:', {
      bucket: this.config.bucket,
      key,
    })
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    // In real implementation, would use AWS SDK to generate signed URL
    return `https://${this.config.bucket}.s3.${this.config.region}.amazonaws.com/${key}?expires=${expiresIn}`
  }

  async exists(key: string): Promise<boolean> {
    // In real implementation, would check S3
    return true
  }
}

/**
 * Factory to create the appropriate storage adapter
 */
export function createStorageAdapter(): IStorageAdapter {
  const env = process.env.NODE_ENV

  if (env === 'production' && process.env.S3_BUCKET) {
    return new S3StorageAdapter({
      bucket: process.env.S3_BUCKET,
      region: process.env.S3_REGION || 'us-east-1',
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
      endpoint: process.env.S3_ENDPOINT,
    })
  }

  return new LocalStorageAdapter()
}
