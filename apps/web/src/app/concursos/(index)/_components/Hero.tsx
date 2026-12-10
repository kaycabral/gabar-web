'use client'

import { Eyebrow } from '@/components/Eyebrow'
import {
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  SearchInput,
  Typography,
} from '@cbrl/design'
import { SlidersHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

interface HeroProps {
  search: string
  onSearchChange: (value: string) => void
  onFilterOpen: () => void
  activeFilterCount: number
  total: number
}

export default function Hero({
  search,
  onSearchChange,
  onFilterOpen,
  activeFilterCount,
  total,
}: HeroProps) {
  const [inputValue, setInputValue] = useState(search)
  const onSearchChangeRef = useRef(onSearchChange)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    onSearchChangeRef.current = onSearchChange
  })

  useEffect(() => {
    setInputValue(search)
  }, [search])

  // Search a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      if (inputValue !== search) onSearchChangeRef.current(inputValue)
    }, 500)
    return () => clearTimeout(t)
  }, [inputValue, search])

  // ⌘K / Ctrl+K focuses the search.
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <header className="flex flex-col gap-6">
      <Breadcrumb aria-label="Navegação">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/">Início</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Concursos</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex max-w-2xl flex-col gap-3">
        <Eyebrow>Explorar · Concursos</Eyebrow>
        <Typography variant="hero">Todos os concursos, um único lugar.</Typography>
        <p className="text-muted-foreground text-body text-pretty">
          Busque entre {total.toLocaleString('pt-BR')} concursos publicados e filtre por banca,
          região, faixa salarial e status.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <SearchInput
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onClear={() => setInputValue('')}
          placeholder="Buscar por nome ou cargo..."
          aria-label="Buscar concurso por nome ou cargo"
          aria-keyshortcuts="Meta+K Control+K"
          containerClassName="min-w-0 md:max-w-md"
        />
        <Button
          type="button"
          variant="outline"
          onClick={onFilterOpen}
          aria-label={activeFilterCount > 0 ? `Filtros (${activeFilterCount} ativo(s))` : 'Filtros'}
        >
          <SlidersHorizontal />
          <span className="max-md:hidden">Filtros</span>
          {activeFilterCount > 0 ? <Badge>{activeFilterCount}</Badge> : null}
        </Button>
      </div>
    </header>
  )
}
