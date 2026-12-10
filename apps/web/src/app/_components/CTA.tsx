import { PageSection } from '@/components/PageSection'
import { SectionHeader } from '@/components/SectionHeader'
import { Button } from '@cbrl/design'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'

export function CTA() {
  return (
    <PageSection
      id="comecar"
      tone="ink"
      size="none"
      className="overflow-clip pt-32 pb-36 md:pt-40 md:pb-44 lg:pt-44"
    >
      <SectionHeader label="Fim · começo" meta="Aberto" tone="dark" />

      <h2 className="text-display-xl text-background max-w-5xl">
        A vaga é sua.
        <br />A gente leva
        <br />
        você até ela.
      </h2>

      <div className="mt-16 flex flex-col justify-between gap-10 border-t border-white/10 pt-14 lg:flex-row lg:items-end">
        <p className="text-background/65 max-w-xl text-[1.1875rem] leading-[1.6]">
          O Gabar está aberto. Explore os concursos publicados, filtre por região, banca e salário e
          leia os editais em um só lugar.
        </p>

        <div className="flex flex-col items-start gap-3 lg:items-end">
          <Button asChild variant="secondary" size="lg">
            <Link href="/concursos">
              Ver concursos
              <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </PageSection>
  )
}
