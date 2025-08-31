#!/bin/bash

# Script di configurazione per SOP Dashboard
# Permette di personalizzare rapidamente la dashboard per fattorie diverse

set -e

echo "🌱 SOP Dashboard - Configurazione Azienda"
echo "========================================"
echo ""

# Funzione per leggere input con valore default
read_input() {
    local prompt="$1"
    local default="$2"
    local varname="$3"
    
    if [ -n "$default" ]; then
        read -p "$prompt [$default]: " input
        eval "$varname=\"\${input:-$default}\""
    else
        read -p "$prompt: " input
        eval "$varname=\"$input\""
    fi
}

# Controlla se il file di configurazione esiste
CONFIG_FILE="data/config/farm.json"
if [ -f "$CONFIG_FILE" ]; then
    echo "Configurazione esistente trovata. Vuoi:"
    echo "1) Aggiornare la configurazione esistente"
    echo "2) Creare una nuova configurazione"
    echo "3) Annullare"
    read -p "Scelta [1]: " choice
    choice=${choice:-1}
    
    case $choice in
        1) echo "Aggiornamento configurazione esistente..." ;;
        2) echo "Creazione nuova configurazione..." ;;
        3) echo "Operazione annullata."; exit 0 ;;
        *) echo "Scelta non valida."; exit 1 ;;
    esac
    echo ""
fi

# Raccolta dati azienda
echo "📋 INFORMAZIONI AZIENDA"
echo "-----------------------"
read_input "ID Azienda (codice univoco)" "FARM-001" FARM_ID
read_input "Nome Azienda" "Azienda Agricola" FARM_NAME
read_input "Anno-Mese adozione SOP (YYYY-MM)" "2024-03" ADOPTION_MONTH
read_input "Numero totale capi" "250" HEADS_COUNT

echo ""
echo "🐄 DATI PRODUTTIVI"
echo "------------------"
read_input "Vacche in lattazione" "120" LACTATING_COWS
read_input "Produzione latte per vacca al giorno (kg)" "28.5" MILK_PER_COW
read_input "Animali che producono letame" "230" ANIMALS_MANURE
read_input "Ettari con concimi chimici" "80" HECTARES_CHEM

echo ""
echo "🌱 ADOZIONE TECNOLOGIE SOP"
echo "--------------------------"
read_input "Capi con SOP STAR COW" "110" HEADS_SOP_COW
read_input "Ettari con riduzione concimi grazie a SOP" "20" HECTARES_SOP
read_input "Trattamento liquami con SOP (s/n)" "s" SLURRY_SOP
read_input "Impianto biogas presente (s/n)" "n" BIOGAS

# Converte s/n in boolean
[ "$SLURRY_SOP" = "s" ] && SLURRY_SOP_BOOL="true" || SLURRY_SOP_BOOL="false"
[ "$BIOGAS" = "s" ] && BIOGAS_BOOL="true" || BIOGAS_BOOL="false"

echo ""
echo "⚙️  PARAMETRI MODELLO (lascia vuoto per valori default)"
echo "---------------------------------------------------"
read_input "Baseline enterica per vacca/giorno (kg CO2)" "22.0" BASELINE_ENTERIC
read_input "Baseline letame per capo/giorno (kg CO2)" "3.2" BASELINE_MANURE  
read_input "Baseline campi per ettaro/giorno (kg CO2)" "1.1" BASELINE_FIELDS
read_input "Riduzione enterica SOP per capo" "0.12" SOP_ENTERIC_REDUCTION
read_input "Riduzione letame SOP (frazione)" "0.18" SOP_MANURE_REDUCTION
read_input "Riduzione campi SOP per ettaro" "0.25" SOP_FIELDS_REDUCTION

echo ""
echo "📊 GENERAZIONE FILE CONFIGURAZIONE"
echo "==================================="

# Backup configurazione esistente se presente
if [ -f "$CONFIG_FILE" ]; then
    backup_file="${CONFIG_FILE}.backup.$(date +%Y%m%d_%H%M%S)"
    cp "$CONFIG_FILE" "$backup_file"
    echo "✅ Backup creato: $backup_file"
fi

# Crea directory se non esiste
mkdir -p "$(dirname "$CONFIG_FILE")"

# Genera il nuovo file JSON
cat > "$CONFIG_FILE" << EOF
{
  "farm_id": "$FARM_ID",
  "name": "$FARM_NAME", 
  "adoption_month": "$ADOPTION_MONTH",
  "heads_count": $HEADS_COUNT,
  "inputs": {
    "lactating_cows": $LACTATING_COWS,
    "milk_kg_per_cow_per_day": $MILK_PER_COW,
    "animals_producing_manure": $ANIMALS_MANURE,
    "hectares_chem_fertilized": $HECTARES_CHEM,
    "heads_with_sop_star_cow": $HEADS_SOP_COW,
    "hectares_reduced_chem_with_sop": $HECTARES_SOP,
    "slurry_treatment_sop": $SLURRY_SOP_BOOL,
    "biogas": $BIOGAS_BOOL
  },
  "model_params": {
    "baseline_enteric_per_cow_per_day": $BASELINE_ENTERIC,
    "baseline_manure_per_head_per_day": $BASELINE_MANURE,
    "baseline_fields_per_hect_per_day": $BASELINE_FIELDS,
    "sop_enteric_reduction_per_head": $SOP_ENTERIC_REDUCTION,
    "sop_manure_reduction": $SOP_MANURE_REDUCTION,
    "sop_fields_reduction_per_hect": $SOP_FIELDS_REDUCTION,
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

echo "✅ Configurazione salvata in: $CONFIG_FILE"
echo ""

# Verifica JSON valido
if command -v jq &> /dev/null; then
    if jq empty "$CONFIG_FILE" 2>/dev/null; then
        echo "✅ File JSON validato correttamente"
    else
        echo "❌ Errore: File JSON non valido"
        exit 1
    fi
else
    echo "⚠️  jq non installato, impossibile validare JSON"
fi

echo ""
echo "🔄 PROSSIMI PASSI"
echo "=================" 
echo "1. Ricompila il progetto: ./build.sh"
echo "2. Riavvia il server: ./dashboard"
echo "3. Apri http://localhost:8080 per vedere la nuova configurazione"
echo ""
echo "📁 CONFIGURAZIONE PERSONALIZZATA"
echo "==============================="
echo "Tutti i dati sono salvati in $CONFIG_FILE"
echo "Puoi modificare manualmente il file o rieseguire questo script."
echo ""
echo "Per fattorie diverse, copia l'intera cartella 'dashboard' e"
echo "riesegui questo script con i dati specifici dell'azienda."
echo ""
echo "🎉 Configurazione completata per: $FARM_NAME"
