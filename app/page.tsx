'use client'

import Navigation from '@/components/navigation'
import MediaExtractor from '@/components/media-extractor'
import Features from '@/components/features'
import { motion } from 'framer-motion'
import { Github, ExternalLink, Mail, Download, ArrowRight, Terminal, Shield, Zap } from 'lucide-react'
import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Background Animation */}
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl"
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
            className="absolute bottom-20 right-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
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

        {/* Hero Content */}
        <div className="container mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/20 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Zap className="w-4 h-4 text-accent" />
              <span className="text-sm text-foreground/80">
                Extract media from any platform
              </span>
            </motion.div>

            <motion.h1
              className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <span className="gradient-text">Universal Media</span>
              <br />
              <span className="text-foreground">Downloader</span>
            </motion.h1>

            <motion.p
              className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-3xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Extract media from Twitter, Instagram, TikTok, YouTube and more. 
              Built with Next.js, featuring stunning design and enterprise-grade security.
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <a
                  href="#extract"
                  className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-accent text-white rounded-full font-semibold hover:shadow-xl hover:shadow-primary/30 transition-all duration-300"
                >
                  <Download className="w-5 h-5" />
                  Start Extracting
                  <ArrowRight className="w-5 h-5" />
                </a>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  href="https://github.com/yourusername/webMediaScrapper"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-8 py-4 glass border border-white/20 rounded-full font-semibold hover:bg-white/20 transition-all duration-300"
                >
                  <Github className="w-5 h-5" />
                  View Source
                </Link>
              </motion.div>
            </motion.div>

            {/* Tech Stack */}
            <motion.div
              className="flex flex-wrap gap-3 justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {[
                'Next.js 14', 'React 18', 'TypeScript', 'Tailwind CSS', 
                'Framer Motion', 'PWA', 'Vercel', 'API Routes'
              ].map((tech, index) => (
                <span
                  key={tech}
                  className="tech-badge"
                  style={{
                    animationDelay: `${0.7 + index * 0.05}s`
                  }}
                >
                  {tech}
                </span>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Media Extractor Section */}
      <section id="extract" className="py-20 px-6">
        <MediaExtractor />
      </section>

      {/* Features Section */}
      <Features />

      {/* Tech Showcase */}
      <section className="py-20 px-6 bg-card/50" id="about">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="gradient-text">Built with Modern Tech</span>
            </h2>
            <p className="text-xl text-foreground/80 max-w-3xl mx-auto">
              Showcasing expertise in modern web development with the latest technologies.
            </p>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                icon: Terminal,
                title: 'Next.js 14',
                description: 'App Router, Server Components, API Routes',
                features: ['App Router', 'Server Actions', 'API Routes', 'Middleware', 'Dynamic Routing']
              },
              {
                icon: Shield,
                title: 'Enterprise Security',
                description: 'Production-ready security implementation',
                features: ['Input Validation', 'Rate Limiting', 'CORS Protection', 'Security Headers', 'Error Handling']
              },
              {
                icon: Zap,
                title: 'Performance',
                description: 'Optimized for speed and user experience',
                features: ['Lazy Loading', 'Image Optimization', 'Caching', 'CDN Ready', 'PWA Support']
              }
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-8"
              >
                <item.icon className="w-12 h-12 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-foreground/70 mb-4">{item.description}</p>
                <div className="space-y-2">
                  {item.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-foreground/60">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {feature}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-6 text-center">
          <div className="flex gap-6 justify-center mb-6">
            <motion.a
              href="https://github.com/yourusername"
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-full glass border border-white/20 hover:scale-110 transition-all"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <Github className="w-5 h-5" />
            </motion.a>
            <motion.a
              href="mailto:your.email@example.com"
              className="p-3 rounded-full glass border border-white/20 hover:scale-110 transition-all"
              whileHover={{ scale: 1.1, rotate: -5 }}
            >
              <Mail className="w-5 h-5" />
            </motion.a>
          </div>
          <p className="text-foreground/60">
            Built with passion and modern web technologies.
          </p>
        </div>
      </footer>
    </main>
  )
}