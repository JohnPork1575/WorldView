import { useEffect, useMemo, useRef, useState } from 'react'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet'
import L from 'leaflet'
import { feature } from 'topojson-client'
import worldData from 'world-atlas/countries-110m.json'

const COUNTRIES = feature(worldData, worldData.objects.countries).features.filter(
  (f) => f.properties.name,
)

const TILE_URL =
  import.meta.env.VITE_TILE_URL ?? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'

const DETAILS_URL =
  'https://restcountries.com/v3.1/all?fields=name,ccn3,capital,region,subregion,population,area,languages,currencies,timezones,borders,flags'

const REGIONS = ['All', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic']

const BORDER = '#334155'
const FILL = '#1e293b'
const SELECTED = '#38bdf8'

function FlyTo({ country }) {
  const map = useMap()
  useEffect(() => {
    if (country) {
      map.flyToBounds(L.geoJSON(country).getBounds(), { padding: [40, 40], maxZoom: 6 })
    }
  }, [country, map])
  return null
}

function Details({ info }) {
  const rows = [
    ['Capital', info.capital?.join(', ')],
    ['Region', [info.region, info.subregion].filter(Boolean).join(' · ')],
    ['Population', info.population?.toLocaleString()],
    ['Area', info.area ? `${info.area.toLocaleString()} km²` : null],
    ['Languages', Object.values(info.languages ?? {}).join(', ')],
    ['Currencies', Object.values(info.currencies ?? {}).map((c) => c.name).join(', ')],
    ['Timezones', info.timezones?.slice(0, 3).join(', ')],
    ['Borders', info.borders?.join(', ') || 'None'],
  ]
  return (
    <>
      {info.flags?.svg && (
        <img src={info.flags.svg} alt="" className="mt-3 w-full rounded border border-slate-700" />
      )}
      <dl className="mt-4 space-y-2 text-sm">
        {rows.map(([label, value]) =>
          value ? (
            <div key={label}>
              <dt className="text-slate-400">{label}</dt>
              <dd>{value}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </>
  )
}

export default function App() {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState('All')
  const [details, setDetails] = useState(null) // Map: numeric country code -> country data
  const [detailsError, setDetailsError] = useState(false)
  const hydrated = useRef(false)

  // Fetch every country's details once
  useEffect(() => {
    let active = true
    fetch(DETAILS_URL)
      .then((r) => {
        if (!r.ok) throw new Error('Request failed')
        return r.json()
      })
      .then((list) => {
        if (active) setDetails(new Map(list.map((c) => [Number(c.ccn3), c])))
      })
      .catch(() => active && setDetailsError(true))
    return () => {
      active = false
    }
  }, [])

  // Once details load, open the country named in the URL hash (e.g. #840)
  useEffect(() => {
    if (!details) return
    const hash = window.location.hash.slice(1)
    const match = hash && COUNTRIES.find((c) => String(c.id) === hash)
    if (match) setSelected(match)
    hydrated.current = true
  }, [details])

  // Keep the URL hash in sync with the selected country
  useEffect(() => {
    if (!hydrated.current) return
    const url = selected
      ? `#${selected.id}`
      : window.location.pathname + window.location.search
    window.history.replaceState(null, '', url)
  }, [selected])

  const regionOf = (id) => details?.get(Number(id))?.region

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return COUNTRIES.filter((c) => c.properties.name.toLowerCase().includes(q)).slice(0, 6)
  }, [query])

  const info = selected && details ? details.get(Number(selected.id)) : null

  const pick = (country) => {
    setSelected(country)
    setQuery('')
  }

  let panelBody = null
  if (selected) {
    if (detailsError) panelBody = <p className="mt-4 text-rose-400">Couldn't load country data.</p>
    else if (!details) panelBody = <p className="mt-4 text-slate-400">Loading details…</p>
    else if (info) panelBody = <Details info={info} />
    else panelBody = <p className="mt-4 text-slate-400">No details available for this country.</p>
  }

  return (
    <div className="relative h-full w-full text-slate-100">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        minZoom={2}
        worldCopyJump
        className="h-full w-full bg-slate-950"
      >
        <TileLayer
          url={TILE_URL}
          className="dark-tiles"
          attribution='&copy; OpenStreetMap contributors'
        />
        <GeoJSON
          key={`${selected?.id ?? 'none'}-${region}-${details ? 'ready' : 'wait'}`}
          data={COUNTRIES}
          style={(f) => {
            const isSelected = f.id === selected?.id
            const dimmed = region !== 'All' && details && regionOf(f.id) !== region
            return {
              color: BORDER,
              weight: 0.6,
              fillColor: isSelected ? SELECTED : FILL,
              fillOpacity: isSelected ? 0.7 : dimmed ? 0.25 : 0.9,
            }
          }}
          onEachFeature={(f, layer) => {
            layer.bindTooltip(f.properties.name, { sticky: true })
            layer.on({
              click: () => pick(f),
              mouseover: () => layer.setStyle({ weight: 1.5, color: '#94a3b8' }),
              mouseout: () => layer.setStyle({ weight: 0.6, color: BORDER }),
            })
          }}
        />
        <FlyTo country={selected} />
      </MapContainer>

      <div className="absolute left-4 top-4 z-[1000] w-72">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches[0]) pick(matches[0])
          }}
          placeholder="Search a country…"
          aria-label="Search countries"
          className="w-full rounded-lg bg-slate-900/90 px-4 py-2 outline-none ring-1 ring-slate-700 focus:ring-sky-500"
        />
        {matches.length > 0 && (
          <ul className="mt-1 overflow-hidden rounded-lg bg-slate-900/95 ring-1 ring-slate-700">
            {matches.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => pick(c)}
                  className="w-full px-4 py-2 text-left hover:bg-slate-800"
                >
                  {c.properties.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="absolute bottom-4 left-4 z-[1000] flex max-w-[60%] flex-wrap gap-2 md:max-w-none">
        {REGIONS.map((r) => (
          <button
            key={r}
            onClick={() => setRegion(r)}
            aria-pressed={region === r}
            className={`rounded-full px-3 py-1 text-xs ring-1 ${
              region === r
                ? 'bg-sky-500 text-slate-950 ring-sky-400'
                : 'bg-slate-900/90 text-slate-300 ring-slate-700 hover:text-white'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {selected && (
        <aside className="absolute inset-x-0 bottom-0 z-[1000] max-h-[55%] overflow-y-auto rounded-t-2xl bg-slate-900/95 p-5 shadow-2xl backdrop-blur md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-80 md:rounded-2xl">
          <button
            onClick={() => setSelected(null)}
            aria-label="Close panel"
            className="float-right text-slate-400 hover:text-white"
          >
            ✕
          </button>
          <h2 className="text-xl font-semibold">{selected.properties.name}</h2>
          {panelBody}
        </aside>
      )}
    </div>
  )
}
