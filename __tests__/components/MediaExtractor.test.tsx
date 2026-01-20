import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, beforeEach, jest } from '@jest/globals'
import MediaExtractor from '@/components/media-extractor'
import axios from 'axios'

// Mock the API
jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

// Mock the platform detection
jest.mock('@/lib/validation', () => ({
  validateUrl: jest.fn((url) => url),
  detectPlatform: jest.fn((url) => {
    if (url.includes('twitter.com')) return 'twitter'
    if (url.includes('instagram.com')) return 'instagram'
    if (url.includes('tiktok.com')) return 'tiktok'
    if (url.includes('youtube.com')) return 'youtube'
    return 'generic'
  })
}))

// Mock next-themes
jest.mock('next-themes', () => ({
  useTheme: () => ({ theme: 'dark', setTheme: jest.fn() })
}))

describe('MediaExtractor Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedAxios.post.mockClear()
  })

  it('renders media extractor interface', () => {
    render(<MediaExtractor />)
    
    expect(screen.getByPlaceholderText(/Paste any social media link here/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Extract Media/i })).toBeInTheDocument()
    expect(screen.getByText(/Universal Media/i)).toBeInTheDocument()
    expect(screen.getByText(/Downloader/i)).toBeInTheDocument()
  })

  it('validates empty URL input', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const button = screen.getByRole('button', { name: /Extract Media/i })
    await user.click(button)
    
    // Should show validation error
    await waitFor(() => {
      // Check for toast or error message
      expect(screen.getByText(/Please enter a URL/)).toBeInTheDocument()
    })
  })

  it('detects Twitter platform correctly', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const twitterUrl = 'https://twitter.com/user/status/123456789'
    
    await user.type(input, twitterUrl)
    
    await waitFor(() => {
      expect(screen.getByText('Twitter')).toBeInTheDocument()
    })
  })

  it('detects Instagram platform correctly', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const instagramUrl = 'https://instagram.com/p/ABC123'
    
    await user.type(input, instagramUrl)
    
    await waitFor(() => {
      expect(screen.getByText('Instagram')).toBeInTheDocument()
    })
  })

  it('detects TikTok platform correctly', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const tiktokUrl = 'https://tiktok.com/@user/video/123456789'
    
    await user.type(input, tiktokUrl)
    
    await waitFor(() => {
      expect(screen.getByText('Tiktok')).toBeInTheDocument()
    })
  })

  it('detects YouTube platform correctly', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const youtubeUrl = 'https://youtube.com/watch?v=ABC123'
    
    await user.type(input, youtubeUrl)
    
    await waitFor(() => {
      expect(screen.getByText('Youtube')).toBeInTheDocument()
    })
  })

  it('handles successful media extraction', async () => {
    const user = userEvent.setup()
    const mockResponse = {
      data: {
        success: true,
        platform: 'twitter',
        media: [
          {
            type: 'image',
            url: 'https://example.com/image.jpg',
            quality: 'original'
          },
          {
            type: 'video',
            url: 'https://example.com/video.mp4',
            quality: '720p'
          }
        ],
        metadata: {
          author: 'Test User',
          text: 'Test tweet',
          likes: 100,
          retweets: 10
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce(mockResponse)
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const button = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/123456789')
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText(/Found 2 media files from twitter/i)).toBeInTheDocument()
      expect(screen.getByText('Test User')).toBeInTheDocument()
      expect(screen.getByText('Test tweet')).toBeInTheDocument()
      expect(screen.getByText('100')).toBeInTheDocument()
    })
  })

  it('handles extraction errors gracefully', async () => {
    const user = userEvent.setup()
    const mockResponse = {
      response: {
        data: {
          success: false,
          error: 'Failed to extract media'
        }
      }
    }

    mockedAxios.post.mockRejectedValueOnce(mockResponse as any)
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const button = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/invalid')
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.getByText(/Network error. Please try again./i)).toBeInTheDocument()
    })
  })

  it('shows loading state during extraction', async () => {
    const user = userEvent.setup()
    
    // Mock axios to not resolve immediately
    mockedAxios.post.mockImplementationOnce(() => new Promise(() => {}))
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const button = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/123456789')
    await user.click(button)
    
    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText(/Extracting Media.../i)).toBeInTheDocument()
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument()
    })
  })

  it('displays media items correctly', async () => {
    const user = userEvent.setup()
    const mockResponse = {
      data: {
        success: true,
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
            quality: '720p',
            bitrate: 1000000
          }
        ],
        metadata: {
          author: 'Test User',
          likes: 100
        }
      }
    }

    mockedAxios.post.mockResolvedValueOnce(mockResponse)
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const button = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/123456789')
    await user.click(button)
    
    await waitFor(() => {
      // Should show 2 media items
      expect(screen.getAllByText(/Download/i)).toHaveLength(2)
      expect(screen.getByText('Image')).toBeInTheDocument()
      expect(screen.getByText('Video')).toBeInTheDocument()
      expect(screen.getByText('720p')).toBeInTheDocument()
      expect(screen.getByText('Test User')).toBeInTheDocument()
    })
  })

  it('handles drag and drop functionality', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const dropzone = screen.getByTestId('dropzone')
    
    // Create a mock file
    const file = new File(['https://twitter.com/user/status/123456789'], 'urls.txt', {
      type: 'text/plain'
    })
    
    // Simulate file drop
    await fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [file],
        items: [{ kind: 'file', type: 'text/plain' }],
        types: ['text/plain']
      }
    })
    
    await waitFor(() => {
      const input = screen.getByPlaceholderText(/Paste any social media link here/i)
      expect(input).toHaveValue('https://twitter.com/user/status/123456789')
    })
  })

  it('supports device preview toggle', async () => {
    const user = userEvent.setup()
    render(<MediaExtractor />)
    
    const devicePreviewButton = screen.getByText(/Device Preview/i)
    await user.click(devicePreviewButton)
    
    // Should toggle device preview mode
    await waitFor(() => {
      expect(screen.getByTestId('device-preview')).toBeInTheDocument()
    })
  })

  it('provides download functionality', async () => {
    const user = userEvent.setup()
    const mockResponse = {
      data: {
        success: true,
        platform: 'twitter',
        media: [
          {
            type: 'image',
            url: 'https://example.com/image.jpg',
            quality: 'original'
          }
        ]
      }
    }

    mockedAxios.post.mockResolvedValueOnce(mockResponse)
    
    // Mock URL.createObjectURL
    global.URL.createObjectURL = jest.fn(() => 'mock-blob-url')
    global.URL.revokeObjectURL = jest.fn()
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const extractButton = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/123456789')
    await user.click(extractButton)
    
    await waitFor(() => {
      const downloadButton = screen.getAllByText(/Download/i)[0]
      expect(downloadButton).toBeInTheDocument()
      
      user.click(downloadButton)
      
      expect(global.URL.createObjectURL).toHaveBeenCalled()
      expect(global.URL.revokeObjectURL).toHaveBeenCalled()
    })
  })

  it('provides share functionality', async () => {
    const user = userEvent.setup()
    const mockResponse = {
      data: {
        success: true,
        platform: 'twitter',
        media: [
          {
            type: 'video',
            url: 'https://example.com/video.mp4',
            quality: '720p'
          }
        ]
      }
    }

    mockedAxios.post.mockResolvedValueOnce(mockResponse)
    
    // Mock navigator.share
    Object.assign(navigator, {
      share: jest.fn().mockResolvedValue(undefined)
    })
    
    render(<MediaExtractor />)
    
    const input = screen.getByPlaceholderText(/Paste any social media link here/i)
    const extractButton = screen.getByRole('button', { name: /Extract Media/i })
    
    await user.type(input, 'https://twitter.com/user/status/123456789')
    await user.click(extractButton)
    
    await waitFor(() => {
      const shareButtons = screen.getAllByRole('button', { name: /Share/i })
      expect(shareButtons.length).toBeGreaterThan(0)
      
      user.click(shareButtons[0])
      
      expect(navigator.share).toHaveBeenCalledWith({
        title: 'Check out this media',
        text: 'Downloaded from Universal Media Downloader',
        url: 'https://example.com/video.mp4'
      })
    })
  })
})