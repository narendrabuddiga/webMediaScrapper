import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import { extractTwitterMedia } from '../lib/extractors/twitterExtractor'
import axios from 'axios'

// Mock axios
jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

describe('Twitter Extractor', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should extract tweet ID from URL', () => {
    const urls = [
      'https://twitter.com/user/status/123456789',
      'https://x.com/user/status/123456789',
      'https://twitter.com/user/status/123456789/photo/1'
    ]

    // Test the private extractTweetId function
    const { extractTweetId } = require('../lib/extractors/twitterExtractor')
    
    urls.forEach(url => {
      expect(extractTweetId(url)).toBe('123456789')
    })
  })

  it('should reject invalid Twitter URLs', () => {
    const { extractTweetId } = require('../lib/extractors/twitterExtractor')
    
    const invalidUrls = [
      'https://twitter.com/user',
      'https://x.com/user/tweets',
      'not-a-url',
      'https://facebook.com/video/123'
    ]

    invalidUrls.forEach(url => {
      expect(() => extractTweetId(url)).toThrow('Invalid Twitter URL format')
    })
  })

  it('should extract tweet data successfully', async () => {
    const mockResponse = {
      data: {
        globalObjects: {
          tweets: {
            '123456789': {
              full_text: 'This is a test tweet',
              created_at: 'Thu Jan 18 15:30:00 +0000 2024',
              favorite_count: 100,
              retweet_count: 25,
              user_id_str: 'user123',
              extended_entities: {
                media: [
                  {
                    type: 'photo',
                    media_url_https: 'https://pbs.twimg.com/media/test.jpg',
                    original_info: {
                      width: 1920,
                      height: 1080
                    }
                  },
                  {
                    type: 'video',
                    video_info: {
                      variants: [
                        {
                          content_type: 'video/mp4',
                          bitrate: 2176000,
                          url: 'https://video.twimg.com/ext_tw_video/test.mp4'
                        },
                        {
                          content_type: 'video/mp4',
                          bitrate: 1500000,
                          url: 'https://video.twimg.com/ext_tw_video/test_480p.mp4'
                        }
                      ]
                    }
                  }
                ]
              }
            }
          },
          users: {
            'user123': {
              name: 'Test User',
              screen_name: 'testuser'
            }
          }
        }
      }
    }

    // Mock guest token request
    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })

    // Mock tweet data request
    mockedAxios.get.mockResolvedValueOnce(mockResponse)

    const result = await extractTwitterMedia('https://twitter.com/user/status/123456789')

    expect(result.platform).toBe('twitter')
    expect(result.media).toHaveLength(2)
    expect(result.media[0].type).toBe('image')
    expect(result.media[0].url).toContain('pbs.twimg.com')
    expect(result.media[0].quality).toBe('original')
    expect(result.media[0].width).toBe(1920)
    expect(result.media[0].height).toBe(1080)

    expect(result.media[1].type).toBe('video')
    expect(result.media[1].url).toContain('video.twimg.com')
    expect(result.media[1].quality).toBe('2176k')
    expect(result.media[1].bitrate).toBe(2176000)

    expect(result.metadata.author).toBe('Test User')
    expect(result.metadata.username).toBe('testuser')
    expect(result.metadata.text).toBe('This is a test tweet')
    expect(result.metadata.likes).toBe(100)
    expect(result.metadata.retweets).toBe(25)
  })

  it('should handle animated GIFs correctly', async () => {
    const mockResponse = {
      data: {
        globalObjects: {
          tweets: {
            '123456789': {
              extended_entities: {
                media: [
                  {
                    type: 'animated_gif',
                    video_info: {
                      variants: [
                        {
                          content_type: 'video/mp4',
                          bitrate: 800000,
                          url: 'https://video.twimg.com/tweet_video/test.gif'
                        }
                      ]
                    }
                  }
                ]
              }
            },
            users: {
              'user123': {
                name: 'Test User',
                screen_name: 'testuser'
              }
            }
          }
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })
    mockedAxios.get.mockResolvedValueOnce(mockResponse)

    const result = await extractTwitterMedia('https://twitter.com/user/status/123456789')

    expect(result.media[0].type).toBe('gif')
    expect(result.media[0].quality).toBe('800k')
    expect(result.media[0].url).toContain('tweet_video')
  })

  it('should handle videos with multiple quality options', async () => {
    const mockResponse = {
      data: {
        globalObjects: {
          tweets: {
            '123456789': {
              extended_entities: {
                media: [
                  {
                    type: 'video',
                    video_info: {
                      variants: [
                        {
                          content_type: 'video/mp4',
                          bitrate: 3200000,
                          url: 'https://video.twimg.com/ext_tw_video/test_1080p.mp4'
                        },
                        {
                          content_type: 'video/mp4',
                          bitrate: 2176000,
                          url: 'https://video.twimg.com/ext_tw_video/test_720p.mp4'
                        },
                        {
                          content_type: 'video/mp4',
                          bitrate: 832000,
                          url: 'https://video.twimg.com/ext_tw_video/test_480p.mp4'
                        }
                      ]
                    }
                  }
                ]
              }
            }
          }
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })
    mockedAxios.get.mockResolvedValueOnce(mockResponse)

    const result = await extractTwitterMedia('https://twitter.com/user/status/123456789')

    // Should select highest bitrate video
    expect(result.media[0].type).toBe('video')
    expect(result.media[0].bitrate).toBe(3200000) // Highest bitrate
    expect(result.media[0].quality).toBe('3200k')
    expect(result.media[0].url).toContain('test_1080p.mp4')
  })

  it('should handle tweets without media', async () => {
    const mockResponse = {
      data: {
        globalObjects: {
          tweets: {
            '123456789': {
              full_text: 'This tweet has no media',
              created_at: 'Thu Jan 18 15:30:00 +0000 2024',
              favorite_count: 10,
              retweet_count: 5,
              extended_entities: {} // No media entities
            }
          },
          users: {
            'user123': {
              name: 'Test User',
              screen_name: 'testuser'
            }
          }
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })
    mockedAxios.get.mockResolvedValueOnce(mockResponse)

    const result = await extractTwitterMedia('https://twitter.com/user/status/123456789')

    expect(result.media).toHaveLength(0)
    expect(result.metadata.text).toBe('This tweet has no media')
    expect(result.metadata.likes).toBe(10)
    expect(result.metadata.retweets).toBe(5)
  })

  it('should handle guest token errors', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('Network error'))

    await expect(extractTwitterMedia('https://twitter.com/user/status/123456789'))
      .rejects.toThrow('Twitter extraction failed: Twitter API authentication failed')
  })

  it('should handle tweet not found errors', async () => {
    const mockResponse = {
      data: {
        globalObjects: {
          tweets: {} // Empty - tweet not found
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })
    mockedAxios.get.mockResolvedValueOnce(mockResponse)

    await expect(extractTwitterMedia('https://twitter.com/user/status/123456789'))
      .rejects.toThrow('Twitter extraction failed: Tweet not found or private')
  })

  it('should handle API request errors', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token: 'test-guest-token' }
    })
    mockedAxios.get.mockRejectedValueOnce(new Error('Rate limited'))

    await expect(extractTwitterMedia('https://twitter.com/user/status/123456789'))
      .rejects.toThrow('Twitter extraction failed: Rate limited')
  })

  it('should include correct headers in API requests', async () => {
    const guestToken = 'test-guest-token'
    
    mockedAxios.post.mockResolvedValueOnce({
      data: { guest_token }
    })

    mockedAxios.get.mockResolvedValueOnce({
      data: {
        globalObjects: {
          tweets: {},
          users: {}
        }
      }
    })

    await extractTwitterMedia('https://twitter.com/user/status/123456789')

    // Check guest token request headers
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://api.twitter.com/1.1/guest/activate.json',
      {},
      {
        headers: {
          "Authorization": "Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAA..."
        }
      }
    )

    // Check tweet data request headers
    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://api.twitter.com/2/timeline/conversation/123456789.json',
      {
        headers: {
          "Authorization": "Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAA...",
          "x-guest-token": guestToken,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
      }
    )
  })
})