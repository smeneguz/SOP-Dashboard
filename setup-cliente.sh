#!/bin/bash

# 🌱 SOP Dashboard - Configurazione Semplificata per Cliente
# Script interattivo per personalizzare la dashboard per ogni azienda agricola

set -e

echo "🌱 ==============================================="
echo "    SOP DASHBOARD - CONFIGURAZIONE CLIENTE"
echo "==============================================="
echo ""
echo "Questo script ti guiderà nella configurazione della dashboard"
echo "per la tua azienda agricola con i prodotti SOP."
echo ""

# Funzione per input con default
read_input() {
    local prompt="$1"
    local default="$2"
    local var_name="$3"
    
    echo -n "📝 $prompt [$default]: "
    read input
    if [ -z "$input" ]; then
        eval "$var_name='$default'"
    else
        eval "$var_name='$input'"
    fi
}

# Funzione per input sì/no
read_yes_no() {
    local prompt="$1"
    local var_name="$2"
    
    while true; do
        echo -n "❓ $prompt (s/n): "
        read input
        case $input in
            [Ss]* ) eval "$var_name=true"; break;;
            [Nn]* ) eval "$var_name=false"; break;;
            * ) echo "⚠️  Rispondi con s (sì) o n (no)";;
        esac
    done
}

echo "📋 INFORMAZIONI AZIENDA"
echo "----------------------"
read_input "Nome azienda" "Azienda Agricola Rossi" FARM_NAME
read_input "Codice identificativo (es. FARM-001)" "FARM-001" FARM_ID
read_input "Mese di adozione SOP (YYYY-MM, es. 2024-03)" "2024-03" ADOPTION_MONTH

echo ""
echo "🐄 DATI BESTIAME"
echo "---------------"
read_input "Numero vacche in lattazione" "120" LACTATING_COWS
read_input "kg latte per capo al giorno" "28.5" MILK_PER_COW_DAY
read_input "Numero totale animali che producono liquame" "230" ANIMALS_MANURE
read_input "Numero capi che usano SOP STAR COW" "110" HEADS_SOP_COW

echo ""
echo "🌾 DATI CAMPI"
echo "------------"
read_input "Ettari coltivati con concimi chimici" "80" HECTARES_CHEM
read_input "Ettari su cui si riduce concimazione con SOP" "20" HECTARES_SOP

echo ""
echo "⚙️ TECNOLOGIE SOP UTILIZZATE"
echo "----------------------------"
read_yes_no "Usi il trattamento liquami SOP?" SLURRY_SOP
read_yes_no "Hai impianto biogas?" BIOGAS

# Calcola il totale capi (per coerenza)
TOTAL_HEADS=$ANIMALS_MANURE

echo ""
echo "✅ RIEPILOGO CONFIGURAZIONE"
echo "=========================="
echo "🏢 Azienda: $FARM_NAME ($FARM_ID)"
echo "📅 Adozione SOP: $ADOPTION_MONTH"
echo "🐄 Vacche in lattazione: $LACTATING_COWS"
echo "🥛 Produzione latte: $MILK_PER_COW_DAY kg/capo/giorno"
echo "💩 Animali con liquame: $ANIMALS_MANURE"
echo "🌟 Capi con SOP STAR COW: $HEADS_SOP_COW"
echo "🌾 Ettari con concimi chimici: $HECTARES_CHEM"
echo "🌱 Ettari ridotti con SOP: $HECTARES_SOP"
echo "💧 Trattamento liquami SOP: $SLURRY_SOP"
echo "⚡ Biogas: $BIOGAS"
echo ""

echo -n "❓ Confermi questa configurazione? (s/n): "
read CONFIRM
if [[ ! $CONFIRM =~ ^[Ss]$ ]]; then
    echo "❌ Configurazione annullata."
    exit 1
fi

# Backup del file esistente
if [ -f "data/config/farm.json" ]; then
    cp "data/config/farm.json" "data/config/farm.json.backup.$(date +%Y%m%d_%H%M%S)"
    echo "📋 Backup del file esistente creato"
fi

# Genera il file JSON di configurazione
cat > "data/config/farm.json" << EOF
{
  "farm_id": "$FARM_ID",
  "name": "$FARM_NAME",
  "adoption_month": "$ADOPTION_MONTH",
  "heads_count": $TOTAL_HEADS,
  "inputs": {
    "lactating_cows": $LACTATING_COWS,
    "milk_kg_per_cow_per_day": $MILK_PER_COW_DAY,
    "animals_producing_manure": $ANIMALS_MANURE,
    "hectares_chem_fertilized": $HECTARES_CHEM,
    "heads_with_sop_star_cow": $HEADS_SOP_COW,
    "hectares_reduced_chem_with_sop": $HECTARES_SOP,
    "slurry_treatment_sop": $SLURRY_SOP,
    "biogas": $BIOGAS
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
      "winter": 0.92,
      "spring": 1.00,
      "summer": 1.10,
      "autumn": 1.04
    }
  },
  "baseline": {
    "window_months": 6
  },
  "tick": {
    "mode": "days",
    "every": 1
  },
  "units": {
    "co2": "kg",
    "nh3": "kg"
  },
  "ui": {
    "language": "it",
    "theme": "high-contrast"
  },
  "features": {
    "ledger_enabled": false,
    "carousel_enabled": true
  }
}
EOF

echo ""
echo "✅ CONFIGURAZIONE COMPLETATA!"
echo "============================"
echo "📝 File generato: data/config/farm.json"
echo ""
echo "🎨 PROSSIMI PASSI - PERSONALIZZAZIONE MEDIA:"
echo "1. 📁 Aggiungi i loghi in: data/farm-media/logos/"
echo "   • sop-logo-white.svg (logo SOP versione bianca)"
echo "   • cliente-logo-white.svg (logo aziendale versione bianca)"
echo ""
echo "2. 📸 Aggiungi foto azienda in: data/farm-media/photos/"
echo "   • azienda-esterno.jpg (foto esterna azienda)"
echo "   • stalla-interno.jpg (foto interna stalla/capannone)"
echo "   • campi-veduta.jpg (veduta dei campi coltivati)"
echo "   • animali-1.jpg, animali-2.jpg (foto animali)"
echo ""
echo "3. 🎬 [Opzionale] Aggiungi video in: data/farm-media/videos/"
echo "   • timelapse-campi.mp4, animali-pascolo.mp4"
echo ""
echo "📋 SPECIFICHE MEDIA:"
echo "   • Loghi: SVG o PNG, min 512x512px, sfondo trasparente"
echo "   • Foto: JPG/PNG, min 1920x1080px, orientamento orizzontale"
echo "   • Video: MP4, 1080p, 30-60 sec, contenuto agricolo"
echo ""
echo "🚀 DOPO AVER AGGIUNTO I MEDIA:"
echo "1. Ricompila la dashboard: ./build.sh"
echo "2. Riavvia il server per applicare le modifiche"
echo "3. La dashboard mostrerà i loghi e media personalizzati"
echo ""
echo "📱 La dashboard è ora configurata per:"
echo "   • 5 schermate con rotazione automatica ogni 15 secondi"
echo "   • Contatori CO₂ personalizzati per $FARM_NAME"
echo "   • Grafici confronto PRIMA/DOPO SOP"
echo "   • Storico progressi ultimi 30 giorni"
echo "   • Font ottimizzati per TV da 24\" a 85\""
echo "   • Loghi SOP e cliente in ogni schermata"
echo ""
echo "🎯 Perfetta per TV/monitor su Raspberry Pi in modalità kiosk!"
