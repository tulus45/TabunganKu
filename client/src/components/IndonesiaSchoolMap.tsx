import { useEffect, useMemo, useState } from "react";
import rawIndonesiaMap from "@svg-maps/indonesia";
import type { School } from "@/lib/api";

type SvgMapLocation = {
  id: string;
  name: string;
  path: string;
};

type SvgMapDefinition = {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
};

type ProvinceSummary = {
  mapName: string;
  displayName: string;
  provinceNames: string[];
  schoolCount: number;
  schoolNames: string[];
};

const indonesiaMap = rawIndonesiaMap as SvgMapDefinition;

const PROVINCE_TO_MAP_NAME: Record<string, string> = {
  "Kepulauan Bangka Belitung": "Bangka Belitung",
  "Daerah Khusus Ibukota Jakarta": "Jakarta Raya",
  "Daerah Istimewa Yogyakarta": "Yogyakarta",
  "Papua Selatan": "Papua",
  "Papua Tengah": "Papua",
  "Papua Pegunungan": "Papua",
  "Papua Barat Daya": "Papua Barat",
};

function toMapProvinceName(provinceName: string) {
  return PROVINCE_TO_MAP_NAME[provinceName] ?? provinceName;
}

function toDisplayProvinceName(mapName: string, provinceNames: string[]) {
  if (provinceNames.length === 1) {
    return provinceNames[0];
  }

  if (mapName === "Papua") {
    return "Papua dan provinsi pemekarannya";
  }

  if (mapName === "Papua Barat") {
    return "Papua Barat dan Papua Barat Daya";
  }

  if (mapName === "Jakarta Raya") {
    return "DKI Jakarta";
  }

  if (mapName === "Yogyakarta") {
    return "DI Yogyakarta";
  }

  return provinceNames.join(", ");
}

function getMapFillColor(schoolCount: number, maxSchoolCount: number) {
  if (schoolCount <= 0) {
    return "#eef3ef";
  }

  const ratio = maxSchoolCount <= 1 ? 1 : schoolCount / maxSchoolCount;
  if (ratio >= 0.75) return "#198754";
  if (ratio >= 0.45) return "#2f9e63";
  return "#7ccf95";
}

export function IndonesiaSchoolMap({ schools }: { schools: School[] }) {
  const [selectedMapName, setSelectedMapName] = useState<string | null>(null);

  const { activeProvinceCount, activeSchoolCount, maxSchoolCount, provinceSummaries, provinceLookup, unmappedProvinceNames } = useMemo(() => {
    const summaryMap = new Map<string, ProvinceSummary>();
    const knownMapNames = new Set(indonesiaMap.locations.map((location) => location.name));
    const unmapped = new Set<string>();

    schools
      .filter((school) => school.status === "active" && school.province.trim())
      .forEach((school) => {
        const mapName = toMapProvinceName(school.province.trim());
        if (!knownMapNames.has(mapName)) {
          unmapped.add(school.province.trim());
          return;
        }

        const existing = summaryMap.get(mapName);
        if (existing) {
          existing.schoolCount += 1;
          existing.schoolNames.push(school.name);
          if (!existing.provinceNames.includes(school.province.trim())) {
            existing.provinceNames.push(school.province.trim());
            existing.provinceNames.sort((left, right) => left.localeCompare(right, "id"));
            existing.displayName = toDisplayProvinceName(mapName, existing.provinceNames);
          }
          return;
        }

        summaryMap.set(mapName, {
          mapName,
          displayName: toDisplayProvinceName(mapName, [school.province.trim()]),
          provinceNames: [school.province.trim()],
          schoolCount: 1,
          schoolNames: [school.name],
        });
      });

    const provinceSummaries = [...summaryMap.values()].sort(
      (left, right) =>
        right.schoolCount - left.schoolCount || left.displayName.localeCompare(right.displayName, "id"),
    );

    const provinceLookup = Object.fromEntries(provinceSummaries.map((item) => [item.mapName, item]));
    const maxSchoolCount = provinceSummaries[0]?.schoolCount ?? 0;
    const activeSchoolCount = provinceSummaries.reduce((sum, province) => sum + province.schoolCount, 0);

    return {
      activeProvinceCount: provinceSummaries.length,
      activeSchoolCount,
      maxSchoolCount,
      provinceSummaries,
      provinceLookup: provinceLookup as Record<string, ProvinceSummary>,
      unmappedProvinceNames: [...unmapped].sort((left, right) => left.localeCompare(right, "id")),
    };
  }, [schools]);

  useEffect(() => {
    if (selectedMapName && provinceLookup[selectedMapName]) {
      return;
    }
    setSelectedMapName(provinceSummaries[0]?.mapName ?? indonesiaMap.locations[0]?.name ?? null);
  }, [provinceLookup, provinceSummaries, selectedMapName]);

  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-foreground">Peta Sebaran Pengguna TabunganKu</h2>
          <p className="mt-1 text-xs text-muted-foreground">Provinsi berwarna hijau menandakan sudah ada sekolah aktif yang memakai aplikasi ini.</p>
        </div>
        <div className="flex gap-2 text-xs">
          <div className="rounded-xl bg-primary-soft px-3 py-2 text-primary">
            <p className="text-[11px] text-primary/80">Provinsi aktif</p>
            <p className="text-base font-bold">{activeProvinceCount}</p>
          </div>
          <div className="rounded-xl bg-muted px-3 py-2 text-foreground">
            <p className="text-[11px] text-muted-foreground">Sekolah aktif</p>
            <p className="text-base font-bold">{activeSchoolCount}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <div className="rounded-2xl border border-border bg-muted/20 p-3">
          <svg viewBox={indonesiaMap.viewBox} aria-label={indonesiaMap.label} className="h-auto w-full">
            {indonesiaMap.locations.map((location) => {
              const summary = provinceLookup[location.name];
              const schoolCount = summary?.schoolCount ?? 0;
              const isSelected = selectedMapName === location.name;
              const label = summary?.displayName ?? location.name;

              return (
                <path
                  key={location.id}
                  d={location.path}
                  fill={getMapFillColor(schoolCount, maxSchoolCount)}
                  stroke={isSelected ? "#14532d" : "#d7dfd8"}
                  strokeWidth={isSelected ? 1.6 : 0.9}
                  className="cursor-pointer transition-opacity duration-150 hover:opacity-85 focus:opacity-85"
                  onMouseEnter={() => setSelectedMapName(location.name)}
                  onFocus={() => setSelectedMapName(location.name)}
                  onClick={() => setSelectedMapName(location.name)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedMapName(location.name);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${label}: ${schoolCount} sekolah`}
                >
                  <title>{`${label}: ${schoolCount} sekolah`}</title>
                </path>
              );
            })}
          </svg>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-border bg-[#eef3ef]" />Belum ada sekolah</div>
            <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-border bg-[#7ccf95]" />Ada sekolah</div>
            <div className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-border bg-[#198754]" />Semakin gelap, semakin banyak</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-foreground">Provinsi Aktif</p>
              <p className="mt-1 text-xs text-muted-foreground">Klik provinsi pada peta untuk menyorot baris yang sesuai di daftar ini.</p>
            </div>
            <div className="rounded-xl bg-primary-soft px-3 py-2 text-right text-primary">
              <p className="text-[11px] text-primary/80">Total provinsi</p>
              <p className="text-base font-bold">{provinceSummaries.length}</p>
            </div>
          </div>

          <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
            {provinceSummaries.length > 0 ? provinceSummaries.map((province) => (
              <button
                key={province.mapName}
                type="button"
                onClick={() => setSelectedMapName(province.mapName)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition ${selectedMapName === province.mapName ? "border-primary bg-primary-soft text-primary" : "border-border/70 bg-muted/20 hover:border-primary/40"}`}
              >
                <p className="min-w-0 truncate pr-3 font-medium">{province.displayName}</p>
                <span className="shrink-0 text-base font-bold">{province.schoolCount}</span>
              </button>
            )) : <p className="text-sm text-muted-foreground">Belum ada sebaran sekolah aktif.</p>}
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1 text-[11px] text-muted-foreground">
        <p>Catatan: wilayah pemekaran Papua saat ini digabung ke provinsi induknya pada peta agar tetap terbaca rapi.</p>
        {unmappedProvinceNames.length > 0 ? <p>Belum termapping di peta: {unmappedProvinceNames.join(", ")}.</p> : null}
        <p>Sumber bentuk peta: MapSVG / @svg-maps/indonesia (CC BY 4.0).</p>
      </div>
    </div>
  );
}
