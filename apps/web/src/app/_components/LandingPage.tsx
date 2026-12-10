import type { LandingStats } from '@/lib/exams-api'
import { Comparison } from './Comparison'
import { CTA } from './CTA'
import { FAQ } from './FAQ'
import { Features } from './Features'
import { FounderStory } from './FounderStory'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { MatchHighlight } from './MatchHighlight'
import { Problem } from './Problem'
import { Quote } from './Quote'

interface LandingPageProps {
  stats: LandingStats
}

export function LandingPage({ stats }: LandingPageProps) {
  return (
    <div className="overflow-x-clip">
      <Hero stats={stats} />
      <Problem />
      <Features />
      <MatchHighlight />
      <HowItWorks />
      <Comparison />
      <FounderStory />
      <Quote />
      <CTA />
      <FAQ />
    </div>
  )
}
