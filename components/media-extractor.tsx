'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Download, 
  Link2, 
  Loader2, 
  CheckCircle, 
  XCircle, 
  Share2, 
  Play,
  Image as ImageIcon,
  ExternalLink,
  Copy,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { useInView } from 'react-intersection-observer'

export default function MediaExtractor() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [detectedPlatform, setDetectedPlatform] = useState(null)
  const [showDevicePreview, setShowDevicePreview] = useState(false)

  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  const detectPlatform = (url) => {
    const platforms = {
      twitter: /(?:twitter\.com|x\.com)\/.*\/status\/\d+/,
      instagram: /(?:instagram\.com|instagr\.am)\/(?:p|reel|tv)\/[\w-]+/,
      tiktok: /(?:tiktok\.com|vm\.tiktok\.com)\/@[\w-]+\/video\/\d+|tiktok\.com\/t\/[\w-]+/,
      youtube: /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)[\w-]+/
    }
    
    for (const [platform, regex] of Object.entries(platforms)) {
      if (regex.test(url)) return platform
    }
    return 'generic'
  }

  const handleUrlChange = (e) => {
    const newUrl = e.target.value
    setUrl(newUrl)
    if (newUrl) {
      setDetectedPlatform(detectPlatform(newUrl))
    } else {
      setDetectedPlatform(null)
    }
  }

  const fetchMedia = async () => {
    if (!url.trim()) {
      toast.error('Please enter a URL')
      return
    }

    setLoading(true)
    setResults(null)

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      })
      
      const data = await response.json()
      
      if (data.success) {
        setResults(data)
        toast.success(`Found ${data.media.length} media files`)
      } else {
        toast.error(data.error || 'Failed to fetch media')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const downloadFile = async (mediaUrl, filename) => {
    try {
      const response = await fetch(mediaUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename || `media_${Date.now()}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Download started')
    } catch (error) {
      toast.error('Download failed')
    }
  }

  const shareContent = async (media) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Check out this media',
          text: 'Downloaded from Universal Media Downloader',
          url: media.url
        })
      } catch (error) {
        copyToClipboard(media.url)
      }
    } else {
      copyToClipboard(media.url)
    }
  }

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Link copied to clipboard')
    } catch (error) {
      toast.error('Failed to copy link')
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    noClick: true,
    noKeyboard: true,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0]
      if (file && file.type.startsWith('text/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          setUrl(e.target.result)
          toast.success('URL loaded from file')
        }
        reader.readAsText(file)
      }
    }
  })

  return (
    <section 
      ref={ref}
      className="min-h-screen flex items-center justify-center py-20 px-6"
      {...getRootProps()}
    >
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            x: [0, 100, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          animate={{
            scale: [1.2, 1, 1.2],
            y: [0, -100, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <div className="container mx-auto max-w-4xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="gradient-text">Universal Media</span>
            <br />
            <span className="text-foreground">Downloader</span>
          </h1>
          <p className="text-xl text-foreground/80 max-w-3xl mx-auto leading-relaxed">
            Extract media from any social platform with our powerful tool. 
            Supporting Twitter, Instagram, TikTok, YouTube and more.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="glass-card rounded-3xl p-8 mb-8"
        >
          {/* Device Preview Toggle */}
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setShowDevicePreview(!showDevicePreview)}
              className="flex items-center gap-2 px-4 py-2 glass rounded-full text-sm hover:bg-white/20 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              Device Preview
            </button>
          </div>

          <div className="space-y-6">
            {/* URL Input */}
            <div className="relative">
              <input
                {...getInputProps()}
                type="text"
                value={url}
                onChange={handleUrlChange}
                placeholder="Paste any social media link here..."
                className="w-full px-6 py-4 pr-12 rounded-2xl bg-white/10 border border-white/20 focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground placeholder-foreground/50 transition-all duration-300"
                disabled={loading}
              />
              <Link2 className="absolute right-4 top-1/2 transform -translate-y-1/2 text-foreground/50 w-5 h-5" />
            </div>

            {/* Platform Detection Badge */}
            <AnimatePresence>
              {detectedPlatform && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2"
                >
                  <span className={`platform-badge ${detectedPlatform}-badge`}>
                    {detectedPlatform.charAt(0).toUpperCase() + detectedPlatform.slice(1)}
                  </span>
                  <span className="text-foreground/70 text-sm">Platform detected</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Extract Button */}
            <motion.button
              onClick={fetchMedia}
              disabled={loading || !url.trim()}
              className="w-full bg-gradient-to-r from-primary to-accent text-white py-4 rounded-2xl font-semibold hover:shadow-xl hover:shadow-primary/30 transition-all duration-300 flex items-center justify-center gap-3 text-lg"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Extracting Media...</span>
                  <div className="loading-dots">
                    <div style={{ '--i': 0 } as any}></div>
                    <div style={{ '--i': 1 } as any}></div>
                    <div style={{ '--i': 2 } as any}></div>
                  </div>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Extract Media
                </>
              )}
            </motion.button>

            {/* Drag & Drop Overlay */}
            {isDragActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-8 border-2 border-dashed border-white/30 rounded-2xl text-center"
              >
                <Download className="w-12 h-12 mx-auto mb-4 text-primary" />
                <p className="text-foreground/80">Drop a file containing URLs here</p>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Results */}
        <AnimatePresence>
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
              className="space-y-6"
            >
              {/* Results Header */}
              <div className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="inline-flex items-center gap-2 px-6 py-3 glass rounded-full"
                >
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="font-semibold">
                    Found {results.media.length} media files from {results.platform}
                  </span>
                </motion.div>
              </div>

              {/* Media Grid */}
              <div className="grid gap-6 md:grid-cols-2">
                {results.media.map((media, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index }}
                    className="media-card"
                  >
                    {/* Media Preview */}
                    <div className="relative h-48 overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        {media.type === 'image' ? (
                          <ImageIcon className="w-16 h-16 text-primary" />
                        ) : (
                          <Play className="w-16 h-16 text-accent" />
                        )}
                      </div>
                    </div>

                    {/* Media Info */}
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-medium text-muted-foreground uppercase">
                          {media.type}
                        </span>
                        {media.quality && (
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                            {media.quality}
                          </span>
                        )}
                      </div>

                      {/* Metadata */}
                      {results.metadata && (
                        <div className="space-y-2 mb-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <span>By:</span>
                            <span className="font-medium text-foreground">
                              {results.metadata.author}
                            </span>
                          </div>
                          {results.metadata.likes && (
                            <div className="flex items-center gap-2">
                              <span>Likes:</span>
                              <span className="font-medium text-foreground">
                                {results.metadata.likes.toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-3">
                        <motion.button
                          onClick={() => downloadFile(media.url, `media_${index + 1}.${media.type === 'image' ? 'jpg' : 'mp4'}`)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </motion.button>

                        <motion.button
                          onClick={() => shareContent(media)}
                          className="p-3 border border-border rounded-xl hover:bg-accent transition-all"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Share2 className="w-4 h-4" />
                        </motion.button>

                        <motion.button
                          onClick={() => copyToClipboard(media.url)}
                          className="p-3 border border-border rounded-xl hover:bg-accent transition-all"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Copy className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}