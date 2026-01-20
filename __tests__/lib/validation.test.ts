import { describe, it, expect } from '@jest/globals'
import { validateUrl, detectPlatform, isValidPlatform, sanitizeInput } from '../validation'

describe('Validation Library', () => {
  describe('validateUrl', () => {
    it('should accept valid HTTP URLs', () => {
      const validUrls = [
        'https://twitter.com/user/status/123456789',
        'http://instagram.com/p/ABC123',
        'https://tiktok.com/@user/video/123456789',
        'https://youtube.com/watch?v=ABC123'
      ]

      validUrls.forEach(url => {
        expect(() => validateUrl(url)).not.toThrow()
        expect(validateUrl(url)).toBe(url)
      })
    })

    it('should reject empty URLs', () => {
      expect(() => validateUrl('')).toThrow('URL is required')
      expect(() => validateUrl(null)).toThrow('URL is required')
      expect(() => validateUrl(undefined)).toThrow('URL is required')
    })

    it('should reject too long URLs', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(2048)
      expect(() => validateUrl(longUrl)).toThrow('URL too long')
    })

    it('should reject invalid URL formats', () => {
      const invalidUrls = [
        'not-a-url',
        'javascript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'ftp://example.com/file',
        '//evil.com/steal',
        'localhost:3000'
      ]

      invalidUrls.forEach(url => {
        expect(() => validateUrl(url)).toThrow('Invalid URL format')
      })
    })
  })

  describe('detectPlatform', () => {
    it('should detect Twitter URLs correctly', () => {
      const twitterUrls = [
        'https://twitter.com/user/status/123456789',
        'https://x.com/user/status/123456789',
        'https://twitter.com/user/status/123456789/photo/1'
      ]

      twitterUrls.forEach(url => {
        expect(detectPlatform(url)).toBe('twitter')
      })
    })

    it('should detect Instagram URLs correctly', () => {
      const instagramUrls = [
        'https://instagram.com/p/ABC123',
        'https://instagr.am/p/ABC123',
        'https://instagram.com/reel/ABC123',
        'https://instagram.com/tv/ABC123'
      ]

      instagramUrls.forEach(url => {
        expect(detectPlatform(url)).toBe('instagram')
      })
    })

    it('should detect TikTok URLs correctly', () => {
      const tiktokUrls = [
        'https://tiktok.com/@username/video/123456789',
        'https://vm.tiktok.com/ABC123',
        'https://tiktok.com/t/ABC123'
      ]

      tiktokUrls.forEach(url => {
        expect(detectPlatform(url)).toBe('tiktok')
      })
    })

    it('should detect YouTube URLs correctly', () => {
      const youtubeUrls = [
        'https://youtube.com/watch?v=ABC123',
        'https://youtu.be/ABC123',
        'https://youtube.com/shorts/ABC123',
        'https://youtube.com/embed/ABC123'
      ]

      youtubeUrls.forEach(url => {
        expect(detectPlatform(url)).toBe('youtube')
      })
    })

    it('should return generic for unsupported platforms', () => {
      const unsupportedUrls = [
        'https://facebook.com/video/123',
        'https://linkedin.com/posts/123',
        'https://reddit.com/r/video/123',
        'https://example.com/video'
      ]

      unsupportedUrls.forEach(url => {
        expect(detectPlatform(url)).toBe('generic')
      })
    })
  })

  describe('isValidPlatform', () => {
    it('should return true for valid platforms', () => {
      const validPlatforms = ['twitter', 'instagram', 'tiktok', 'youtube']
      
      validPlatforms.forEach(platform => {
        expect(isValidPlatform(platform)).toBe(true)
      })
    })

    it('should return false for invalid platforms', () => {
      const invalidPlatforms = ['facebook', 'linkedin', 'reddit', 'generic', '']
      
      invalidPlatforms.forEach(platform => {
        expect(isValidPlatform(platform)).toBe(false)
      })
    })
  })

  describe('sanitizeInput', () => {
    it('should sanitize HTML and script injection', () => {
      const inputs = [
        '<script>alert("xss")</script>',
        'javascript:void(0)',
        'data:text/html,<script>alert(1)</script>',
        '<img src="x" onerror="alert(1)">',
        'text with <b>bold</b> tags'
      ]

      const expected = ['alert("xss")', 'void(0)', '', 'img src="x" onerror="alert(1)"', 'text with bold tags']

      inputs.forEach((input, index) => {
        expect(sanitizeInput(input)).toBe(expected[index])
      })
    })

    it('should trim whitespace', () => {
      const inputs = [
        '  https://example.com  ',
        '\t\nhttps://example.com\t\n',
        '   https://example.com   '
      ]

      inputs.forEach(input => {
        expect(sanitizeInput(input)).toBe('https://example.com')
      })
    })

    it('should throw error for non-string inputs', () => {
      const invalidInputs = [null, undefined, 123, {}, [], true]
      
      invalidInputs.forEach(input => {
        expect(() => sanitizeInput(input)).toThrow('Input must be a string')
      })
    })
  })
})