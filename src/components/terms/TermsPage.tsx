'use client'

import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'
import { ShieldCheck, FileText, RefreshCcw, Truck, Lock, AlertCircle } from 'lucide-react'

const fadeIn = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
}

const TermsPage = () => {
  const { navigate } = useStore()

  const sections = [
    {
      icon: <FileText className="h-6 w-6 text-gold" />,
      title: 'General Terms',
      content: [
        'By accessing and placing an order with EXC Perfumes, you confirm that you are in agreement with and bound by the terms and conditions outlined below.',
        'These terms apply to the entire website and any email, text, or other communication channels between you and EXC Perfumes.',
        'We reserve the right to update or modify these terms at any time without prior notice. Continued use of the website after changes constitutes acceptance of the new terms.',
      ],
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-gold" />,
      title: 'Products & Pricing',
      content: [
        'All products displayed on our website are subject to availability. We reserve the right to discontinue any product at any time.',
        'Prices for our products are subject to change without notice. We shall not be liable to you or any third party for any price change.',
        'We make every effort to display colors and images of our products as accurately as possible. However, we cannot guarantee that your monitor display will accurately reflect the actual color.',
        'EXC Perfumes reserves the right to refuse or cancel any order for any reason, including limitations on quantities available for purchase and inaccuracies in pricing.',
      ],
    },
    {
      icon: <Lock className="h-6 w-6 text-gold" />,
      title: 'Privacy & Data Protection',
      content: [
        'Your use of our website is also governed by our Privacy Policy, which is incorporated into these Terms by reference.',
        'We collect personal information solely for the purpose of processing your orders and improving your shopping experience.',
        'We implement industry-standard security measures to protect your personal information from unauthorized access, alteration, or destruction.',
        'Your payment information is encrypted and processed securely. We do not store your credit card details on our servers.',
      ],
    },
    {
      icon: <Truck className="h-6 w-6 text-gold" />,
      title: 'Orders, Shipping & Delivery',
      content: [
        'By placing an order, you represent that all information provided is accurate and complete.',
        'We reserve the right to refuse or cancel orders that appear fraudulent, unauthorized, or in violation of these terms.',
        'Shipping times are estimated and may vary based on location, carrier availability, and other factors. EXC Perfumes is not responsible for delays caused by shipping carriers.',
        'Risk of loss and title for items purchased pass to you upon delivery of the product to the shipping carrier.',
      ],
    },
    {
      icon: <RefreshCcw className="h-6 w-6 text-gold" />,
      title: 'Returns & Refunds',
      content: [
        'Due to the nature of our products, returns are accepted only for items that are damaged, defective, or incorrectly shipped.',
        'Return requests must be made within 7 days of receiving the product. Items must be unused, unopened, and in their original packaging.',
        'Refunds will be processed within 7-10 business days after we receive and inspect the returned item.',
        'Shipping costs are non-refundable unless the return is a result of our error.',
      ],
    },
    {
      icon: <AlertCircle className="h-6 w-6 text-gold" />,
      title: 'Liability & Disclaimer',
      content: [
        'EXC Perfumes shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our products or website.',
        'Our total liability for any claim arising from the use of our products shall not exceed the amount paid by you for the specific product in question.',
        'We are not responsible for any allergic reactions or skin sensitivities. It is the customer\'s responsibility to check ingredient lists and perform a patch test before full application.',
        'The content on this website is provided on an "as is" basis without any warranties, expressed or implied.',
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
            Legal Information
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-[family-name:var(--font-playfair)] text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6"
          >
            <span className="gold-text">Terms & Conditions</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-[#8A8578] text-base sm:text-lg leading-relaxed max-w-2xl mx-auto"
          >
            Please read these terms carefully before using our website or placing an order.
            By engaging with EXC Perfumes, you agree to be bound by the following terms.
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

      {/* Terms Sections */}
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
            Have Questions?
          </h3>
          <p className="text-[#8A8578] text-sm sm:text-base leading-relaxed mb-6 max-w-lg mx-auto">
            If you have any questions about these Terms & Conditions, feel free to reach out to us. We&apos;re here to help.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('about')}
              className="px-6 py-3 border border-gold/30 text-gold text-sm tracking-wider uppercase font-semibold hover:bg-gold/10 transition-colors"
            >
              About Us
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

export default TermsPage
