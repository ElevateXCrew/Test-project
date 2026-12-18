'use client'

import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'
import { Eye, Database, ShieldCheck, Share2, Cookie, Mail, Lock } from 'lucide-react'

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
}

const PrivacyPage = () => {
  const { navigate } = useStore()

  const sections = [
    {
      icon: <Eye className="h-6 w-6 text-gold" />,
      title: 'Information We Collect',
      content: [
        'When you visit our website, we automatically collect certain information about your device, including your web browser, IP address, time zone, and some cookies that are installed on your device.',
        'Additionally, as you browse the site, we collect information about the individual web pages or products you view, what websites or search terms referred you to the site, and how you interact with the site.',
        'When you make a purchase or attempt to make a purchase through the site, we collect your name, billing address, shipping address, payment information, email address, and phone number. This is referred to as "Order Information".',
        'We may also collect information you voluntarily provide when you contact us for support, sign up for our newsletter, or create an account.',
      ],
    },
    {
      icon: <Database className="h-6 w-6 text-gold" />,
      title: 'How We Use Your Information',
      content: [
        'We use the Order Information that we collect generally to fulfill any orders placed through the site (including processing your payment information, arranging for shipping, and providing you with invoices and/or order confirmations).',
        'We use your information to communicate with you about our products, services, promotions, and events, and to provide you with news and information we think will be of interest to you.',
        'We use Device Information to help us screen for potential risk and fraud (in particular, your IP address), and more generally to improve and optimize our site.',
        'We may use your information to comply with applicable laws, regulations, and legal processes.',
      ],
    },
    {
      icon: <Share2 className="h-6 w-6 text-gold" />,
      title: 'Information Sharing',
      content: [
        'We share your Personal Information with third parties to help us use your Personal Information, as described above. For example, we use payment gateways to power our online store.',
        'We may share your information with shipping and logistics partners to deliver your orders.',
        'We may also share your information to comply with applicable laws and regulations, to respond to a subpoena, search warrant, or other lawful request for information we receive, or to otherwise protect our rights.',
        'We do not sell, trade, or rent your personal identification information to others.',
      ],
    },
    {
      icon: <Lock className="h-6 w-6 text-gold" />,
      title: 'Data Security',
      content: [
        'We implement a variety of security measures to maintain the safety of your personal information when you place an order or enter, submit, or access your personal information.',
        'All sensitive/credit information you supply is transmitted via Secure Socket Layer (SSL) technology and then encrypted into our payment gateway providers database.',
        'While we strive to use commercially acceptable means to protect your personal information, we cannot guarantee its absolute security.',
        'We regularly review our data collection, storage, and processing practices, including physical security measures, to prevent unauthorized access to our systems.',
      ],
    },
    {
      icon: <Cookie className="h-6 w-6 text-gold" />,
      title: 'Cookies & Tracking',
      content: [
        'We use cookies and similar tracking technologies to track activity on our service and hold certain information to improve and analyze our service.',
        'You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some portions of our service.',
        'We may use third-party services such as Google Analytics that collect, monitor, and analyze this type of information in order to increase our service\'s functionality.',
        'These third-party service providers have their own privacy policies addressing how they use such information.',
      ],
    },
    {
      icon: <Mail className="h-6 w-6 text-gold" />,
      title: 'Your Rights',
      content: [
        'You have the right to access the personal information we hold about you and to ask that your personal information be corrected, updated, or deleted.',
        'If you would like to exercise these rights, please contact us through the contact information below.',
        'You may opt out of receiving marketing communications from us at any time by following the unsubscribe instructions included in our emails or by contacting us directly.',
        'We will respond to your request within a reasonable timeframe and will notify you of the actions taken.',
      ],
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-gold" />,
      title: 'Policy Changes',
      content: [
        'We may update this privacy policy from time to time in order to reflect, for example, changes to our practices or for other operational, legal, or regulatory reasons.',
        'We encourage you to review this policy periodically for any changes. Changes to this policy are effective when they are posted on this page.',
        'If we make material changes to this policy, we will notify you by updating the "Last Updated" date at the top of this policy.',
        'Your continued use of the site after any changes constitutes acceptance of the updated policy.',
      ],
    },
  ]

  return (
    <main className="bg-[#0A0A0A] min-h-screen">
      {/* Hero */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-gradient-to-b from-[#C9A84C]/10 via-[#C9A84C]/5 to-transparent blur-[120px] pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-gold text-sm font-medium tracking-[0.3em] uppercase mb-4"
          >
            Your Privacy Matters
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-[family-name:var(--font-playfair)] text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          >
            <span className="gold-text">Privacy Policy</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-[#8A8578] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto"
          >
            At EXC Perfumes, we are committed to protecting your privacy and ensuring
            the security of your personal information.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-6 flex items-center justify-center gap-2 text-xs text-[#8A8578]"
          >
            <span>Last updated: July 2026</span>
          </motion.div>
        </div>
      </section>

      {/* Privacy Sections */}
      <section className="mx-auto max-w-4xl px-6 pb-24">
        <div className="space-y-8">
          {sections.map((section, i) => (
            <motion.div
              key={i}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              variants={fadeIn}
              className="border border-gold/10 bg-[#111111] rounded-lg p-8 hover:border-gold/25 transition-colors duration-300"
            >
              <div className="flex items-center gap-3 mb-5">
                {section.icon}
                <h2 className="font-[family-name:var(--font-playfair)] text-xl sm:text-2xl font-semibold text-[#F5F0E8]">
                  {section.title}
                </h2>
              </div>
              <ul className="space-y-3">
                {section.content.map((item, j) => (
                  <li key={j} className="flex items-start gap-3 text-[#8A8578] text-sm sm:text-base leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-16 text-center border border-gold/15 rounded-lg p-10 bg-gradient-to-b from-[#111111] to-[#0A0A0A]"
        >
          <h3 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold text-[#F5F0E8] mb-4">
            Questions About Your Privacy?
          </h3>
          <p className="text-[#8A8578] text-sm sm:text-base leading-relaxed mb-6 max-w-lg mx-auto">
            If you have any questions about this Privacy Policy or how we handle your data, feel free to reach out. We&apos;re here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('terms')}
              className="px-6 py-3 border border-gold/30 text-gold text-sm tracking-wider uppercase font-semibold hover:bg-gold/10 transition-colors"
            >
              Terms & Conditions
            </button>
            <a
              href="https://wa.me/923027156335"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-gold text-black text-sm tracking-wider uppercase font-semibold hover:brightness-110 transition-colors"
            >
              Contact on WhatsApp
            </a>
          </div>
        </motion.div>
      </section>
    </main>
  )
}

export default PrivacyPage
