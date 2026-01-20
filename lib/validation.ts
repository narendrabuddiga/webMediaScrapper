import { z } from 'zod'

// URL validation schema
export const urlSchema = z.object({
  url: z.string()
    .min(1, 'URL is required')
    .max(2048, 'URL too long (max 2048 characters)')
    .refine((url) => {
      try {
        const urlObj = new URL(url)
        return ['http:', 'https:'].includes(urlObj.protocol)
      } catch {
        return false
      }
    }, 'Invalid URL format - must be a valid HTTP/HTTPS URL')
})

// Platform detection patterns
export const platformPatterns = {
  twitter: /(?:twitter\.com|x\.com)\/.*\/status\/\d+/,
  instagram: /(?:instagram\.com|instagr\.am)\/(?:p|reel|tv)\/[\w-]+/,
  tiktok: /(?:tiktok\.com|vm\.tiktok\.com)\/@[\w-]+\/video\/\d+|tiktok\.com\/t\/[\w-]+/,
  youtube: /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)[\w-]+/
} as const

export type Platform = keyof typeof platformPatterns

// Validation functions
export function validateUrl(url: unknown): string {
  try {
    const result = urlSchema.parse({ url })
    return result.url
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new Error(error.errors[0]?.message || 'Invalid URL')
    }
    throw new Error('Invalid URL')
  }
}

export function detectPlatform(url: string): Platform | 'generic' {
  for (const [platform, pattern] of Object.entries(platformPatterns)) {
    if (pattern.test(url)) {
      return platform as Platform
    }
  }
  return 'generic'
}

export function isValidPlatform(platform: string): platform is Platform {
  return Object.keys(platformPatterns).includes(platform)
}

// Rate limiting validation
export function validateRateLimit(ip: string, timestamp: number): boolean {
  // This would integrate with your rate limiting solution
  return true
}

// Security validation
export function sanitizeUrl(url: string): string {
  // Remove potential XSS and other security issues
  return url
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '')
    .trim()
}

// Input sanitization
export function sanitizeInput(input: unknown): string {
  if (typeof input !== 'string') {
    throw new Error('Input must be a string')
  }
  
  return input
    .replace(/[<>]/g, '') // Remove potential HTML
    .replace(/javascript:/gi, '') // Remove potential script injection
    .replace(/data:/gi, '') // Remove data URLs
    .trim()
}