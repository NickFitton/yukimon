import { useMemo, useState } from "react"

import cards from "@/data/yuka-morii-cards.json"

type YukaMoriiCard = (typeof cards)[number]
type SortMode = "pokedex-asc" | "pokedex-desc" | "release-asc" | "release-desc"

const sortOptions: { label: string; value: SortMode }[] = [
  { label: "Pokédex # ↑", value: "pokedex-asc" },
  { label: "Pokédex # ↓", value: "pokedex-desc" },
  { label: "Release date ↑", value: "release-asc" },
  { label: "Release date ↓", value: "release-desc" },
]

const dateFormatter = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

function formatDate(date: YukaMoriiCard["publishedAt"]) {
  return dateFormatter.format(new Date(`${date}T00:00:00`))
}

function compareNullableNumbers(
  left: number | null,
  right: number | null,
  direction: "asc" | "desc"
) {
  if (left === null && right === null) return 0
  if (left === null) return 1
  if (right === null) return -1

  return direction === "asc" ? left - right : right - left
}

function compareCards(left: YukaMoriiCard, right: YukaMoriiCard, sortMode: SortMode) {
  const [field, direction] = sortMode.split("-") as [
    "pokedex" | "release",
    "asc" | "desc",
  ]

  const primarySort =
    field === "pokedex"
      ? compareNullableNumbers(left.pokedexNumber, right.pokedexNumber, direction)
      : direction === "asc"
        ? left.publishedAt.localeCompare(right.publishedAt)
        : right.publishedAt.localeCompare(left.publishedAt)

  return (
    primarySort ||
    left.name.localeCompare(right.name) ||
    left.set.localeCompare(right.set) ||
    left.number.localeCompare(right.number, undefined, { numeric: true })
  )
}

export function App() {
  const [sortMode, setSortMode] = useState<SortMode>("release-asc")
  const ownedCount = cards.filter((card) => card.owned).length
  const setCount = new Set(cards.map((card) => card.setId)).size
  const [hideOwned, setHideOwned] = useState(false)
  const sortedCards = useMemo(
    () =>
      [...cards]
        .filter((card) => !hideOwned || !card.owned)
        .sort((left, right) => compareCards(left, right, sortMode)),
    [hideOwned, sortMode]
  )

  return (
    <main className="min-h-svh bg-[radial-gradient(circle_at_top_left,var(--color-muted),transparent_32rem)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="flex flex-col gap-5 rounded-3xl border bg-card/80 p-6 shadow-sm backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl space-y-3">
            <p className="text-sm font-medium tracking-[0.28em] text-muted-foreground uppercase">
              Hardcoded card archive
            </p>
            <div className="space-y-2">
              <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">
                Yuka Morii Pokémon cards
              </h1>
              <p className="text-muted-foreground text-pretty md:text-lg">
                A local JSON catalog of English Pokémon TCG cards by clay
                artist Yuka Morii, with image URLs plus editable set, publish
                date, Pokédex number, and owned metadata.
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-center md:min-w-80">
            <Stat label="Cards" value={cards.length} />
            <Stat label="Sets" value={setCount} />
            <Stat label="Owned" value={ownedCount} />
          </dl>
        </header>

        <section className="flex flex-col gap-4 rounded-2xl border bg-card/80 p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-semibold">Sort gallery</h2>
            <p className="text-sm text-muted-foreground">
              Showing {sortedCards.length} of {cards.length} cards. Order by
              Pokédex number or release date in either direction.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
            <label className="flex cursor-pointer items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground">
              <input
                type="checkbox"
                checked={hideOwned}
                onChange={(event) => setHideOwned(event.target.checked)}
                className="size-4 accent-primary"
              />
              Hide owned
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sort cards">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSortMode(option.value)}
                  aria-pressed={sortMode === option.value}
                  className={
                    sortMode === option.value
                      ? "rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm"
                      : "rounded-full border bg-background px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  }
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="Yuka Morii card gallery"
          className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-5"
        >
          {sortedCards.map((card) => (
            <article
              key={card.id}
              className="group overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <a
                href={card.image.large}
                target="_blank"
                rel="noreferrer"
                className="block bg-muted p-3"
              >
                <img
                  src={card.image.large}
                  alt={`${card.name} from ${card.set}`}
                  loading="lazy"
                  className="aspect-[734/1024] w-full rounded-xl object-cover shadow-md transition duration-300 group-hover:scale-[1.02]"
                  sizes="(min-width: 1280px) 180px, (min-width: 768px) 25vw, 50vw"
                />
              </a>
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{card.name}</h2>
                    <p className="truncate text-sm text-muted-foreground">
                      {card.set} · #{card.number}
                    </p>
                  </div>
                  <span
                    className={
                      card.owned
                        ? "rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
                        : "rounded-full bg-secondary px-2 py-1 text-xs font-medium text-muted-foreground"
                    }
                  >
                    {card.owned ? "Owned" : "Missing"}
                  </span>
                </div>

                <dl className="grid gap-1 text-xs text-muted-foreground">
                  <Metadata
                    label="Pokédex"
                    value={
                      card.pokedexNumbers.length > 0
                        ? card.pokedexNumbers.map((number) => `#${number}`).join(", ")
                        : "—"
                    }
                  />
                  <Metadata label="Published" value={formatDate(card.publishedAt)} />
                  <Metadata label="Series" value={card.series} />
                  {card.rarity ? <Metadata label="Rarity" value={card.rarity} /> : null}
                </dl>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border bg-background/70 p-3">
      <dt className="text-xs font-medium text-muted-foreground uppercase">{label}</dt>
      <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

function Metadata({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt>{label}</dt>
      <dd className="truncate text-foreground">{value}</dd>
    </div>
  )
}

export default App
