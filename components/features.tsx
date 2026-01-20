'use client'

import { motion } from 'framer-motion'
import { Download, Zap, Shield, Smartphone, Globe, Settings } from 'lucide-react'
import { useInView } from 'react-intersection-observer'

const features = [
  {
    icon: Download,
    title: 'Multi-Platform Support',
    description: 'Extract media from Twitter, Instagram, TikTok, YouTube and more with a single tool.',
    color: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Optimized extraction algorithms deliver your media files in seconds, not minutes.',
    color: 'from-yellow-500 to-orange-500'
  },
  {
    icon: Shield,
    title: 'Secure & Private',
    description: 'Enterprise-grade security with no data storage. Your privacy is our priority.',
    color: 'from-green-500 to-emerald-500'
  },
  {
    icon: Smartphone,
    title: 'Mobile Friendly',
    description: 'Responsive design works perfectly on all devices - desktop, tablet, and mobile.',
    color: 'from-purple-500 to-pink-500'
  },
  {
    icon: Globe,
    title: 'Cross-Platform',
    description: 'Works on any modern browser. No installation required, just visit and use.',
    color: 'from-red-500 to-rose-500'
  },
  {
    icon: Settings,
    title: 'Customizable',
    description: 'Choose quality, format, and more. Full control over your media downloads.',
    color: 'from-indigo-500 to-blue-500'
  }
]

export default function Features() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  })

  return (
    <section ref={ref} className="py-20 px-6" id="features">
      <div className="container mx-auto max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">Powerful Features</span>
          </h2>
          <p className="text-xl text-foreground/80 max-w-3xl mx-auto">
            Everything you need to extract media from any platform, 
            all in one beautifully designed tool.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ 
                duration: 0.6, 
                delay: index * 0.1,
                type: "spring",
                stiffness: 100
              }}
              className="group"
            >
              <div className="glass-card p-8 h-full hover:scale-105 transition-all duration-500">
                {/* Icon */}
                <motion.div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}
                  whileHover={{ rotate: 5, scale: 1.1 }}
                >
                  <feature.icon className="w-8 h-8 text-white" />
                </motion.div>

                {/* Content */}
                <h3 className="text-xl font-bold mb-4 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-foreground/70 leading-relaxed">
                  {feature.description}
                </p>

                {/* Hover Effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  initial={false}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}