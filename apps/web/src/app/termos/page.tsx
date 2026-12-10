import { cn } from '@/lib/utils'
import { Container, Prose, SITE_CONTAINER, Typography } from '@cbrl/design'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Termos de uso',
  description: 'Termos de uso do Gabar.',
}

const LAST_UPDATED = '2026-12-01'
const CONTACT_EMAIL = 'contato@cbrl.dev'

export default function TermosPage() {
  return (
    <div className={cn(SITE_CONTAINER, 'py-10 sm:py-16')}>
      <Container size="prose">
        <Typography variant="hero">Termos de uso</Typography>
        <p className="text-muted-foreground mt-2 text-sm">Última atualização: {LAST_UPDATED}</p>

        <Prose className="mt-8">
          <h2>1. Aceitação</h2>
          <p>Ao acessar o Gabar você concorda com estes termos. Se discordar, não use o serviço.</p>

          <h2>2. Sobre o serviço</h2>
          <p>
            Gabar é uma plataforma de busca de concursos públicos brasileiros. Os dados de editais,
            vagas, datas e conteúdo programático são informações públicas dos órgãos e bancas.
          </p>

          <h2>3. Conduta proibida</h2>
          <ul>
            <li>Tentar abusar da plataforma (scraping massivo, bypass de controles, injection).</li>
          </ul>

          <h2>4. Propriedade intelectual</h2>
          <p>
            O código, design e marca do Gabar são nossos. Conteúdo de editais e gabaritos é dos
            órgãos públicos / bancas — apenas indexamos.
          </p>

          <h2>5. Limitação de responsabilidade</h2>
          <p>
            Gabar agrega e organiza informação pública. Sempre verifique informações oficiais no
            site da banca antes de tomar decisões (data de prova, data de inscrição, edital
            vigente). Não somos responsáveis por divergência entre nosso índice e a fonte oficial.
          </p>

          <h2>6. Mudanças</h2>
          <p>Atualizações nestes termos são publicadas aqui com nova data de última atualização.</p>

          <h2>7. Foro e legislação</h2>
          <p>
            Estes termos são regidos pelas leis brasileiras. Foro da comarca de Manaus/AM, salvo
            quando lei do consumidor determinar foro do domicílio do consumidor.
          </p>

          <h2>8. Contato</h2>
          <p>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>

          <h2>Histórico de versões</h2>
          <ul>
            <li>
              <strong>{LAST_UPDATED}</strong>: fim da lista de espera; o Gabar está aberto.
            </li>
            <li>
              <strong>2026-05-07</strong>: versão inicial.
            </li>
          </ul>
        </Prose>
      </Container>
    </div>
  )
}
