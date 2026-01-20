import { extractTwitterMedia } from './twitterExtractor'
import { extractInstagramMedia } from './instagramExtractor'
import { extractTiktokMedia } from './tiktokExtractor'
import { extractYoutubeMedia } from './youtubeExtractor'
import { Platform, ExtractionResult } from '../types'

export async function extractMedia(url: string, detectedPlatform?: Platform): Promise<ExtractionResult> {
  // Use provided platform or detect it
  const platform = detectedPlatform || detectPlatformFromUrl(url)
  
  console.log(`Extracting from platform: ${platform}`)

  try {
    switch (platform) {
      case 'twitter':
        return await extractTwitterMedia(url)
      case 'instagram':
        return await extractInstagramMedia(url)
      case 'tiktok':
        return await extractTiktokMedia(url)
      case 'youtube':
        return await extractYoutubeMedia(url)
      default:
        throw new Error(`Unsupported platform: ${platform}`)
    }
  } catch (error) {
    console.error(`Error extracting from ${platform}:`, error)
    throw new Error(`Failed to extract media from ${platform}: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Platform detection patterns
const platformPatterns = {
  twitter: /(?:twitter\.com|x\.com)\/.*\/status\/\d+/,
  instagram: /(?:instagram\.com|instagr\.am)\/(?:p|reel|tv)\/[\w-]+/,
  tiktok: /(?:tiktok\.com|vm\.tiktok\.com)\/@[\w-]+\/video\/\d+|tiktok\.com\/t\/[\w-]+/,
  youtube: /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)[\w-]+/
} as const

function detectPlatformFromUrl(url: string): Platform | 'generic' {
  for (const [platform, pattern] of Object.entries(platformPatterns)) {
    if (pattern.test(url)) {
      return platform as Platform
    }
  }
  return 'generic'
}

export { detectPlatformFromUrl }
export type { Platform }