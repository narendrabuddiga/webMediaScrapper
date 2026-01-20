export interface MediaItem {
  type: 'image' | 'video' | 'gif'
  url: string
  quality?: string
  width?: number
  height?: number
  bitrate?: number
  contentType?: string
}

export interface Metadata {
  author?: string
  username?: string
  text?: string
  created_at?: string
  likes?: number
  retweets?: number
  shares?: number
  comments?: number
  views?: number
  duration?: number
  thumbnail?: string
  title?: string
  description?: string
}

export interface ExtractionResult {
  platform: string
  media: MediaItem[]
  metadata: Metadata
}

export interface ApiResponse {
  success: boolean
  platform?: string
  media?: MediaItem[]
  metadata?: Metadata
  error?: string
}

export interface PlatformConfig {
  name: string
  pattern: RegExp
  extractor: (url: string) => Promise<ExtractionResult>
}