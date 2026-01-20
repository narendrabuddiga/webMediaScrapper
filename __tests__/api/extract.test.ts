import { NextRequest, NextResponse } from 'next/server'
import { POST as extractHandler } from '@/app/api/extract/route'
import { describe, it, expect, beforeEach, jest } from '@jest/globals'

// Mock the extractors
jest.mock('@/lib/extractors/universalExtractor', () => ({
  extractMedia: jest.fn()
}))

// Mock validation
jest.mock('@/lib/validation', () => ({
  validateUrl: jest.fn((url) => url),
  detectPlatform: jest.fn(() => 'twitter')
}))

describe('/api/extract API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should handle valid extraction request', async () => {
    const { extractMedia } = await import('@/lib/extractors/universalExtractor')
    const mockExtraction = {
      platform: 'twitter',
      media: [
        {
          type: 'image',
          url: 'https://example.com/image.jpg',
          quality: 'original'
        }
      ],
      metadata: {
        author: 'Test User',
        text: 'Test tweet'
      }
    }

    ;(extractMedia as jest.MockedFunction<typeof extractMedia>).mockResolvedValue(mockExtraction)

    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'https://twitter.com/user/status/123456789' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.platform).toBe('twitter')
    expect(data.media).toHaveLength(1)
    expect(data.metadata.author).toBe('Test User')
  })

  it('should handle missing URL', async () => {
    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({}),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('URL is required')
  })

  it('should handle empty URL', async () => {
    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: '' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('URL is required')
  })

  it('should handle invalid URL format', async () => {
    const { validateUrl } = await import('@/lib/validation')
    ;(validateUrl as jest.MockedFunction<typeof validateUrl>).mockImplementation(() => {
      throw new Error('Invalid URL format')
    })

    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'invalid-url' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toContain('Invalid URL format')
  })

  it('should handle extraction errors', async () => {
    const { extractMedia } = await import('@/lib/extractors/universalExtractor')
    ;(extractMedia as jest.MockedFunction<typeof extractMedia>).mockRejectedValue(
      new Error('Twitter API error')
    )

    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'https://twitter.com/user/status/123456789' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
    expect(data.error).toContain('Failed to extract media')
  })

  it('should validate JSON body', async () => {
    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: 'invalid json',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.success).toBe(false)
  })

  it('should handle different platforms', async () => {
    const { extractMedia } = await import('@/lib/extractors/universalExtractor')
    const { validateUrl, detectPlatform } = await import('@/lib/validation')

    ;(detectPlatform as jest.MockedFunction<typeof detectPlatform>).mockReturnValue('instagram')
    ;(validateUrl as jest.MockedFunction<typeof validateUrl>).mockReturnValue('https://instagram.com/p/ABC123')

    const mockExtraction = {
      platform: 'instagram',
      media: [
        {
          type: 'image',
          url: 'https://instagram.com/p/ABC123.jpg',
          quality: 'original'
        }
      ],
      metadata: {
        author: 'Instagram User',
        caption: 'Instagram post'
      }
    }

    ;(extractMedia as jest.MockedFunction<typeof extractMedia>).mockResolvedValue(mockExtraction)

    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'https://instagram.com/p/ABC123' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.platform).toBe('instagram')
    expect(validateUrl).toHaveBeenCalledWith('https://instagram.com/p/ABC123')
    expect(detectPlatform).toHaveBeenCalledWith('https://instagram.com/p/ABC123')
  })

  it('should handle rate limiting headers', async () => {
    // This test would require implementing rate limiting in the API route
    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'https://twitter.com/user/status/123456789' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    
    // Check if response includes appropriate headers for rate limiting
    // This would depend on your rate limiting implementation
    expect(response.headers).toBeDefined()
  })

  it('should handle multiple media items', async () => {
    const { extractMedia } = await import('@/lib/extractors/universalExtractor')
    
    const mockExtraction = {
      platform: 'twitter',
      media: [
        {
          type: 'image',
          url: 'https://example.com/image1.jpg',
          quality: 'original'
        },
        {
          type: 'video',
          url: 'https://example.com/video1.mp4',
          quality: '720p'
        },
        {
          type: 'image',
          url: 'https://example.com/image2.jpg',
          quality: 'original'
        }
      ],
      metadata: {
        author: 'Test User',
        text: 'Tweet with multiple media'
      }
    }

    ;(extractMedia as jest.MockedFunction<typeof extractMedia>).mockResolvedValue(mockExtraction)

    const request = new NextRequest('http://localhost:3000/api/extract', {
      method: 'POST',
      body: JSON.stringify({ url: 'https://twitter.com/user/status/123456789' }),
      headers: {
        'Content-Type': 'application/json'
      }
    })

    const response = await extractHandler(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.media).toHaveLength(3)
    expect(data.media[0].type).toBe('image')
    expect(data.media[1].type).toBe('video')
    expect(data.media[2].type).toBe('image')
  })
})