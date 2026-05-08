import {
  ArrowRight,
  CircleDashed,
  LayoutGrid,
  Orbit,
  Palette,
  Sparkles,
  Type,
} from "lucide-react"

import { LatestUpdate } from "@/components/latest-update"
import { PageHeader } from "@/components/page-header"
import { ProjectProperties } from "@/components/project-properties"
import { ProjectsTable } from "@/components/projects-table"
import {
  HealthIcon,
  PriorityIcon,
  ProjectStatusIcon,
} from "@/components/status-icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { designSystemProjects } from "@/lib/data"

const colorTokens = [
  {
    name: "Canvas",
    token: "--background",
    previewClassName: "bg-background",
    note: "Base do produto e superfícies vazadas",
  },
  {
    name: "Surface",
    token: "--card",
    previewClassName: "bg-card",
    note: "Cards, painéis e blocos de contexto",
  },
  {
    name: "Popover",
    token: "--popover",
    previewClassName: "bg-popover",
    note: "Menus, overlays e feedback flutuante",
  },
  {
    name: "Primary",
    token: "--primary",
    previewClassName: "bg-primary",
    note: "Ação principal, foco e navegação ativa",
  },
  {
    name: "Secondary",
    token: "--secondary",
    previewClassName: "bg-secondary",
    note: "Estados neutros e superfícies suaves",
  },
  {
    name: "Accent",
    token: "--accent",
    previewClassName: "bg-accent",
    note: "Hover, seleção contextual e ênfase leve",
  },
  {
    name: "Success",
    token: "--success",
    previewClassName: "bg-success",
    note: "Health on-track e estados positivos",
  },
  {
    name: "Warning",
    token: "--warning",
    previewClassName: "bg-warning",
    note: "Health at-risk e atenção operacional",
  },
  {
    name: "Destructive",
    token: "--destructive",
    previewClassName: "bg-destructive",
    note: "Erros, risco alto e ações irreversíveis",
  },
]

const typographyScale = [
  {
    label: "Display",
    className: "text-[32px] font-semibold tracking-[-0.02em] text-foreground",
    sample: "Hub controla complexidade com clareza.",
    spec: "32 / 600 / -2%",
  },
  {
    label: "Section",
    className: "text-2xl font-semibold text-foreground",
    sample: "Fundations and product rhythms",
    spec: "24 / 600 / 0",
  },
  {
    label: "Body",
    className: "text-sm leading-6 text-foreground/90",
    sample: "Texto operacional compacto, com boa leitura e baixa distração visual.",
    spec: "14 / 400 / 160%",
  },
  {
    label: "Muted",
    className: "text-sm text-muted-foreground",
    sample: "Metadados, descrições e contexto secundário.",
    spec: "14 / 400 / muted",
  },
  {
    label: "Mono",
    className: "font-mono text-sm text-foreground",
    sample: "var(--primary)  oklch(0.62 0.16 274)",
    spec: "Geist Mono / 14",
  },
]

const spacingScale = [4, 8, 12, 16, 24, 32]

const radiusScale = [
  { name: "sm", value: 4 },
  { name: "md", value: 6 },
  { name: "lg", value: 8 },
  { name: "xl", value: 12 },
]

const motionScale = [
  { name: "Instant", value: "120ms", note: "focus ring e micro feedback" },
  { name: "Default", value: "200ms", note: "dialog, hover, zoom" },
  { name: "Calm", value: "300ms", note: "transições mais amplas" },
]

export default function DesignSystemPage() {
  const featuredProject =
    designSystemProjects.find((project) => project.slug === "design-system") ?? designSystemProjects[0]

  const tableRows = designSystemProjects.slice(0, 3).map((project) => ({
    id: project.id,
    slug: project.slug,
    name: project.name,
    health: project.health,
    priority: project.priority,
    lead: project.lead,
    targetDate: project.targetDate,
    documentsCount: project.documents.length,
    progress: project.progress,
    latestUpdateDate: project.latestUpdate.date,
  }))

  return (
    <>
      <PageHeader
        crumbs={[
          { label: "Hub", href: "/projects" },
          { label: "Design System" },
        ]}
      />

      <div className="flex-1 overflow-y-auto bg-background">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 py-6 lg:px-10 lg:py-8">
          <section className="relative overflow-hidden rounded-[24px] border border-border bg-gradient-to-br from-card via-card to-background px-6 py-8 lg:px-8 lg:py-10">
            <div className="absolute inset-y-0 right-0 hidden w-[36%] bg-[radial-gradient(circle_at_top_right,rgba(98,98,255,0.24),transparent_52%)] lg:block" />

            <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.9fr)]">
              <div className="space-y-5">
                <Badge variant="outline" className="gap-1.5 border-primary/30 bg-primary/10 text-primary">
                  <Sparkles className="size-3.5" />
                  Sistema operacional visual do Hub
                </Badge>

                <div className="space-y-3">
                  <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.03em] text-balance text-foreground lg:text-5xl">
                    Um design system escuro, técnico e preciso para documentos, projetos e navegação operacional.
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-muted-foreground lg:text-lg">
                    A biblioteca do projeto combina a disciplina do shadcn/ui com uma direção visual inspirada em ferramentas como Linear: contraste contido, superfícies profundas, acento índigo e densidade informacional alta sem ruído.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button className="gap-2">
                    Publicar biblioteca visual
                    <ArrowRight className="size-4" />
                  </Button>
                  <Button variant="outline">Sincronizar tokens com código</Button>
                  <Button variant="ghost">Documentar variantes no Figma</Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <MetricCard
                  icon={Palette}
                  label="Foundations"
                  value="9 tokens"
                  note="cores semânticas, radius e motion"
                />
                <MetricCard
                  icon={LayoutGrid}
                  label="Primitivos"
                  value="12 blocos"
                  note="button, input, badge, card, progress"
                />
                <MetricCard
                  icon={Orbit}
                  label="Padrões"
                  value="4 superfícies"
                  note="header, properties, updates e data table"
                />
              </div>
            </div>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Color system</CardTitle>
                <CardDescription>
                  A base cromática é curta, semântica e orientada a produto. O sistema evita excesso de matizes e usa o índigo apenas onde intenção e foco realmente importam.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {colorTokens.map((token) => (
                  <div key={token.name} className="rounded-xl border border-border bg-background/80 p-3">
                    <div className={`mb-3 h-24 rounded-lg border border-border ${token.previewClassName}`} />
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{token.name}</p>
                        <code className="font-mono text-[11px] text-muted-foreground">{token.token}</code>
                      </div>
                      <p className="text-sm text-muted-foreground">{token.note}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid gap-6">
              <Card className="border-border/80 bg-card/70">
                <CardHeader>
                  <CardTitle>Typography</CardTitle>
                  <CardDescription>
                    Geist e Geist Mono criam o tom do produto: técnico, contemporâneo e objetivo, sem cair em frieza excessiva.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {typographyScale.map((item) => (
                    <div key={item.label} className="rounded-xl border border-border bg-background/70 p-4">
                      <div className="mb-2 flex items-center justify-between gap-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                        <span>{item.label}</span>
                        <span>{item.spec}</span>
                      </div>
                      <p className={item.className}>{item.sample}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-border/80 bg-card/70">
                <CardHeader>
                  <CardTitle>Rhythm</CardTitle>
                  <CardDescription>
                    O produto opera com escala curta: espaçamentos precisos, cantos médios e motion rápido para preservar foco.
                  </CardDescription>
                </CardHeader>
                <CardContent className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Spacing</p>
                    {spacingScale.map((space) => (
                      <div key={space} className="flex items-center gap-3">
                        <span className="w-8 text-xs text-muted-foreground">{space}</span>
                        <div className="h-2 rounded-full bg-primary/80" style={{ width: `${space * 6}px` }} />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Radius</p>
                      <div className="grid grid-cols-4 gap-2">
                        {radiusScale.map((radius) => (
                          <div key={radius.name} className="space-y-2 text-center">
                            <div
                              className="h-14 border border-border bg-background"
                              style={{ borderRadius: `${radius.value}px` }}
                            />
                            <p className="text-xs text-muted-foreground">
                              {radius.name} · {radius.value}px
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Motion</p>
                      <div className="space-y-2">
                        {motionScale.map((motion) => (
                          <div key={motion.name} className="flex items-center justify-between rounded-lg border border-border bg-background/70 px-3 py-2">
                            <div>
                              <p className="text-sm font-medium text-foreground">{motion.name}</p>
                              <p className="text-xs text-muted-foreground">{motion.note}</p>
                            </div>
                            <span className="font-mono text-xs text-primary">{motion.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="grid gap-6 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Core primitives</CardTitle>
                <CardDescription>
                  Os componentes base trabalham sempre em cima dos tokens semânticos. Os estados são compactos, de borda curta e com feedback visual imediato.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Buttons</p>
                  <div className="flex flex-wrap gap-3">
                    <Button>Padrão</Button>
                    <Button variant="secondary">Secundário</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="destructive">Destrutivo</Button>
                    <Button variant="link">Link contextual</Button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Button size="sm">Pequeno</Button>
                    <Button>Default</Button>
                    <Button size="lg">Grande</Button>
                    <Button size="icon" aria-label="Ação icônica">
                      <CircleDashed className="size-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
                  <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Inputs</p>
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Nome do projeto</label>
                        <Input value="Hub de Documentação" readOnly />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Resumo</label>
                        <Input value="Biblioteca compartilhada, tema escuro, fluxo operacional." readOnly />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Selection</p>
                    <label className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground">
                      <Checkbox checked aria-label="Modo escuro" />
                      <span>Modo escuro como tema padrão</span>
                    </label>
                    <label className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground">
                      <Checkbox aria-label="Publicar componentes" />
                      <span>Publicar variantes em biblioteca</span>
                    </label>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
                  <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Badges</p>
                    <div className="flex flex-wrap gap-2">
                      <Badge>Primary</Badge>
                      <Badge variant="secondary">Secondary</Badge>
                      <Badge variant="outline">Outline</Badge>
                      <Badge variant="destructive">Critical</Badge>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">Progress</p>
                    <div className="space-y-3">
                      <Progress value={24} />
                      <Progress value={56} />
                      <Progress value={82} />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Status language</CardTitle>
                <CardDescription>
                  Saúde, prioridade e progresso usam o mesmo idioma visual em toda a experiência. Os ícones sempre aparecem em escala pequena e contextual.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2">
                <StatusCard
                  title="Health"
                  items={[
                    {
                      icon: <HealthIcon health="on-track" />,
                      label: "On track",
                      helper: "verde reservado para estabilidade e confiança",
                    },
                    {
                      icon: <HealthIcon health="at-risk" />,
                      label: "At risk",
                      helper: "amarelo para atenção sem alarme total",
                    },
                    {
                      icon: <HealthIcon health="off-track" />,
                      label: "Off track",
                      helper: "vermelho para bloqueio ou risco material",
                    },
                    {
                      icon: <HealthIcon health="no-update" />,
                      label: "No update",
                      helper: "neutro para ausência de sinal",
                    },
                  ]}
                />
                <StatusCard
                  title="Priority + status"
                  items={[
                    {
                      icon: <PriorityIcon priority="urgent" />,
                      label: "Urgent",
                      helper: "intensidade alta com ícone ascendente",
                    },
                    {
                      icon: <PriorityIcon priority="medium" />,
                      label: "Medium",
                      helper: "tensão controlada, sem ruído cromático",
                    },
                    {
                      icon: <ProjectStatusIcon status="in-progress" />,
                      label: "In progress",
                      helper: "estado de execução com foco âmbar",
                    },
                    {
                      icon: <ProjectStatusIcon status="completed" />,
                      label: "Completed",
                      helper: "check verde só quando o fluxo termina",
                    },
                  ]}
                />
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Product patterns</CardTitle>
                <CardDescription>
                  O design system não para nos átomos. O valor do Hub aparece nos blocos compostos que o time repete todos os dias.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <ProjectProperties project={featuredProject} projectSlug={featuredProject.slug} />
                <LatestUpdate project={featuredProject} projectSlug={featuredProject.slug} />
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Data-heavy views</CardTitle>
                <CardDescription>
                  Tabelas e listas privilegiam escaneabilidade: colunas curtas, labels discretos e progresso visível no fim da linha.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                <ProjectsTable projects={tableRows} />
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]">
            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Implementation contract</CardTitle>
                <CardDescription>
                  O Figma deve refletir exatamente o contrato visual já exposto pelo código: tokens CSS, primitives Radix/shadcn e padrões compartilhados do shell do produto.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-3">
                <ContractCard
                  title="Foundations"
                  note="Mapear cores semânticas, raio base e tipografia Geist / Geist Mono em variáveis de light e dark."
                />
                <ContractCard
                  title="Primitives"
                  note="Publicar Button, Badge, Input, Checkbox, Progress e Card com variantes equivalentes às classes do frontend."
                />
                <ContractCard
                  title="Patterns"
                  note="Transformar Page Header, Project Properties, Latest Update e Projects Table em blocos compostos reutilizáveis."
                />
              </CardContent>
            </Card>

            <Card className="border-border/80 bg-card/70">
              <CardHeader>
                <CardTitle>Brand cues</CardTitle>
                <CardDescription>
                  A assinatura visual é contida: escuro profundo, tipografia precisa, bordas sutis e cor usada como orientação, não decoração.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-xl border border-border bg-background/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Type className="size-4 text-primary" />
                    Leituras curtas, ritmo denso
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Os títulos usam peso 600 e tracking negativo leve. O corpo é compacto, respirando por espaçamento e não por exagero tipográfico.
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-background/70 p-4">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                    <Palette className="size-4 text-primary" />
                    Um acento, vários papéis
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">
                    O índigo guia ações, seleção e hierarquia. Verde, amarelo e vermelho aparecem apenas em estados operacionais e nunca como decoração.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </>
  )
}

function MetricCard({
  icon: Icon,
  label,
  value,
  note,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  note: string
}) {
  return (
    <div className="rounded-2xl border border-border bg-background/70 p-4 backdrop-blur-sm">
      <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary">
        <Icon className="size-5" />
      </div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-foreground">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
    </div>
  )
}

function StatusCard({
  title,
  items,
}: {
  title: string
  items: Array<{ icon: React.ReactNode; label: string; helper: string }>
}) {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-4">
      <p className="mb-3 text-xs uppercase tracking-[0.16em] text-muted-foreground">{title}</p>
      <div className="space-y-2">
        {items.map((item) => (
          <div key={item.label} className="flex items-start gap-3 rounded-lg border border-border bg-card px-3 py-2.5">
            <span className="mt-0.5 text-foreground">{item.icon}</span>
            <div>
              <p className="text-sm font-medium text-foreground">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.helper}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContractCard({ title, note }: { title: string; note: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-4">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{note}</p>
    </div>
  )
}
