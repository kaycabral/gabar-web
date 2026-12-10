import { Badge, Button, Typography } from '@cbrl/design'
import { BellRing } from 'lucide-react'

export function AlertsCTA() {
  return (
    <section
      aria-labelledby="alerts-cta-heading"
      className="bg-card border-border flex flex-col gap-6 rounded-xl border p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex max-w-xl flex-col gap-2">
        <Badge tone="warning">Em breve</Badge>
        <Typography variant="title" id="alerts-cta-heading">
          Monte sua trilha com o concurso certo.
        </Typography>
        <p className="text-muted-foreground text-sm text-pretty">
          Receba alertas quando surgir edital no seu recorte — por estado, banca ou área de
          interesse. Sem spam, só o que importa.
        </p>
      </div>
      <Button type="button" size="lg" disabled className="w-fit">
        <BellRing />
        Configurar alertas
      </Button>
    </section>
  )
}
