
# SOP Dashboard - Kiosk Emissioni CO₂/NH₃

Dashboard interattiva per il monitoraggio offline delle emissioni di gas serra in aziende agricole, con tecnologia SOP.

## Panoramica

Questa è una web-app kiosk progettata per funzionare offline su dispositivi mini-PC/Raspberry Pi collegati a TV outdoor. Mostra una dashboard dinamica con:

- **Grafici CO₂ in tempo reale** - Emissioni totali e risparmi
- **KPI di sostenibilità** - Riduzione percentuale, risparmio annuale
- **Breakdown dettagliato** - Analisi per fonte (enterico, liquami, campi)
- **Ticker animato** - Contatore risparmi con equivalenze ambientali
- **Galleria aziendale** - Foto e loghi dell'azienda
- **Storytelling sostenibile** - Consigli e informazioni educative

## Architettura

### Backend (Go 1.22+)
- **Server HTTP** stateless con stdlib `net/http`
- **API REST** per dati in tempo reale (`/api/health`, `/api/summary`, `/api/config`)
- **Motore di calcolo** deterministico per emissioni e risparmi
- **Time Integrity & Recovery (TIR)** - Gestione orologio di sistema
- **Serving statico** per frontend e media aziendali

### Frontend (React + TypeScript + Vite)
- **Interface kiosk** responsive (24″ - 85″, 1080p - 4K)
- **Grafici interattivi** con Recharts
- **Carousel automatico** tra diverse viste
- **Design high-contrast** ottimizzato per leggibilità
- **Modalità offline** by design

### Dati
- **Configurazione JSON** per azienda (`farm.json`)
- **Nessun database** - calcolo on-the-fly
- **Resilienza** a blackout e problemi di orologio
- **File system** read-only friendly

## Quick Start

### Prerequisiti
- **Go 1.22+**
- **Node.js 18+** con pnpm
- **Linux/macOS** (testato su Raspberry Pi OS)

### Sviluppo Locale

```bash
# Clone repository
git clone <repository-url>
cd SOP_Dashboard/dashboard

# Backend
cd app/backend-go
go mod tidy
go run cmd/dashboard/main.go

# Frontend (nuovo terminale)
cd app/frontend
pnpm install
pnpm dev
```

La dashboard sarà accessibile su:
- **Backend API**: http://localhost:8080/api/
- **Frontend dev**: http://localhost:5173 (in dev)
- **Frontend prod**: http://localhost:8080 (servito dal backend)

### Build Produzione

```bash
# Build completo (backend + frontend)
./scripts/build.sh

# Output in dist/ pronto per il deploy
```

## Configurazione Azienda

Il file `data/config/farm.json` configura tutti i parametri:

```json
{
  "farm_id": "FARM-001",
  "name": "Azienda Rossi",
  "adoption_month": "2024-03",
  "heads_count": 250,
  "inputs": {
    "lactating_cows": 120,
    "animals_producing_manure": 230,
    "hectares_chem_fertilized": 80,
    "heads_with_sop_star_cow": 110,
    "hectares_reduced_chem_with_sop": 20,
    "slurry_treatment_sop": true,
    "biogas": false
  },
  "model_params": {
    "baseline_enteric_per_cow_per_day": 22.0,
    "baseline_manure_per_head_per_day": 3.2,
    "baseline_fields_per_hect_per_day": 1.1,
    "sop_enteric_reduction_per_head": 0.12,
    "sop_manure_reduction": 0.18,
    "sop_fields_reduction_per_hect": 0.25,
    "biogas_offset_per_day": 0.0,
    "seasonality": {
      "winter": 0.92, "spring": 1.00,
      "summer": 1.10, "autumn": 1.04
    }
  },
  "baseline": { "window_months": 6 },
  "tick": { "mode": "days", "every": 1 },
  "units": { "co2": "kg", "nh3": "kg" },
  "ui": { "language": "it", "theme": "high-contrast" },
  "features": { "ledger_enabled": false, "carousel_enabled": true }
}
```

## Deploy Raspberry Pi

### Installazione Automatica

```bash
# Su Raspberry Pi con Raspberry Pi OS
sudo ./dist/install.sh

# Verifica servizi
sudo systemctl status dashboard.service
sudo systemctl status kiosk.service
```

### Configurazione Manuale

```bash
# Copia file
sudo mkdir -p /opt/dashboard
sudo cp -r dist/* /opt/dashboard/
sudo chown -R dashboard:dashboard /opt/dashboard

# Installa servizi
sudo cp dist/systemd/*.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable dashboard.service kiosk.service

# Avvia
sudo systemctl start dashboard.service
sudo systemctl start kiosk.service
```

### Chromium Kiosk

Il kiosk usa Chromium con parametri ottimizzati:

```bash
chromium-browser \
  --kiosk \
  --app=http://localhost:8080 \
  --disable-web-security \
  --no-sandbox \
  --noerrdialogs \
  --disable-session-crashed-bubble
```

## 🔧 API Endpoints

### `GET /api/health`
Status sistema e clock safety:
```json
{
  "status": "ok",
  "clock": "system",
  "utc_now": "2025-08-31T15:30:00Z",
  "clock_safe": true,
  "last_seen_utc": "2025-08-31T15:29:45Z",
  "version": "dev"
}
```

### `GET /api/config`
Configurazione pubblica azienda:
```json
{
  "farm_id": "FARM-001",
  "name": "Azienda Rossi",
  "adoption_month": "2024-03",
  "heads_count": 250,
  "units": { "co2": "kg", "nh3": "kg" },
  "features": { "carousel_enabled": true }
}
```

### `GET /api/summary?from=2024-01-01&to=2024-12-31&scope=absolute`
Dati serie temporale e KPI:
```json
{
  "kpi": {
    "reduction_pct": 14.4,
    "saved_ytd_kg": 1234.5,
    "last_period": { "period_start": "2024-08-30T00:00:00Z", "co2_kg": 57.08, "saved_total_kg": 9.58 }
  },
  "series": [
    { "period_start": "2024-01-01T00:00:00Z", "co2_kg": 57.08, "saved_total_kg": 9.58, "enteric_saved_kg": 5.2, "manure_saved_kg": 3.1, "fields_saved_kg": 1.28 }
  ],
  "adoption_month": "2024-03-01T00:00:00Z"
}
```

## Carousel Kiosk

La dashboard ruota automaticamente tra 5 viste:

1. **Dashboard Principale** (25s) - KPI + grafico principale
2. **Breakdown Risparmi** (20s) - Dettaglio per categoria 
3. **Ticker Risparmi** (15s) - Contatore animato con equivalenze
4. **Galleria Azienda** (20s) - Foto e loghi
5. **Storytelling** (20s) - Consigli sostenibilità

## Resilienza e TIR

### Time Integrity & Recovery
- **Clock Safety**: Verifica che l'orologio non vada indietro
- **Banner Warning**: Mostra avviso se clock non affidabile
- **Graceful Degradation**: Dati storici disponibili anche con clock issues

### File System Safety
- **Scritture atomiche**: Sempre `.tmp` + `rename()`
- **Read-only root**: Supporta OverlayFS
- **Minimal writes**: Solo `/opt/dashboard/data/meta/last_seen.json`

## Testing

```bash
# Backend tests
cd app/backend-go
go test ./...

# Frontend tests (if added)
cd app/frontend
pnpm test
```

---

**SOP Dashboard** - Innovazione sostenibile per l'agricoltura del futuro 🌱
