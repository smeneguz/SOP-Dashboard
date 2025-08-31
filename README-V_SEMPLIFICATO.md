# SOP Dashboard - Versione Semplificata Kiosk

**Dashboard di sostenibilità per aziende agricole con tecnologia SOP**

Una soluzione **semplice e chiara** per mostrare l'impatto ambientale delle tecnologie SOP in modalità "cartellone digitale" su TV/monitor esterni.

## **Caratteristiche Principali**

### **Design Semplificato**
- **4 schermate** che ruotano automaticamente ogni 15 secondi
- **Font grandi** e colori ad alto contrasto per visibilità a distanza
- **Nessuna interazione** richiesta - perfetto per TV esterne
- **Storytelling chiaro** stile "contatori ENEL"

### **Cosa Mostra**

**Schermata 1: Contatore Principale**
- Kg CO₂ risparmiata con animazione contatore
- Stile "Grazie a SOP stai risparmiando..."
- Nome azienda e branding

**Schermata 2: Equivalenze Comprensibili**
- "Il tuo impatto equivale a X alberi piantati"
- "Y auto tolte dalla strada per un anno"
- Visualizzazioni immediate e intuitive

**Schermata 3: Come Riduci le Emissioni**
- Breakdown per categoria: vacche, liquami, campi
- Solo le tecnologie SOP effettivamente usate dall'azienda
- Icone chiare e numeri grandi

**Schermata 4: Info Azienda + Storytelling**
- Informazioni azienda (nome, numero capi, ettari)
- Messaggio motivazionale sulla sostenibilità
- Call to action

## **Setup Rapidissimo per Clienti**

### 1. Configurazione Cliente (1 comando)
```bash
./setup-cliente.sh
```
Script interattivo che chiede:
- Nome azienda
- Numero vacche in lattazione
- kg latte/capo/giorno  
- Numero animali con liquame
- Ettari coltivati
- Numero capi con SOP STAR COW
- Ettari con riduzione concimazione SOP
- Trattamento liquami SOP (sì/no)
- Biogas (sì/no)

### 2. Build e Deploy (1 comando)
```bash
./build.sh
```

### 3. Avvio (1 comando)
```bash
cd app/backend-go && ./dashboard
```

## **Perfetto per**

- **Raspberry Pi** collegato a TV esterna
- **Monitor da 24" a 85"** con risoluzione 1080p-4K
- **Ambienti esterni** - sale d'attesa, ingressi azienda
- **Zero manutenzione** - funziona offline, rotazione automatica

## 🔧 **Input/Output del Modello**

### **Dati in Input**
- Numero vacche in lattazione
- kg latte/capo/giorno
- Numero tot animali che producono liquame  
- Ettari coltivati con concimi chimici
- Numero capi con SOP STAR COW
- Ettari con riduzione concimazione SOP
- Trattamento liquami con SOP (sì/no)
- Biogas (sì/no)

### **Dati in Output**
- **a) Emissioni totali** (baseline senza SOP)
- **b) Riduzione emissioni enteriche** (grazie a SOP STAR COW)
- **c) Riduzione emissioni da liquami** (grazie a trattamento SOP)
- **d) Riduzione emissioni da campi** (meno concimi chimici)
- **e) Emissioni risparmiate totali** (b + c + d)

### **Equivalenze Calcolate**
- Alberi piantati equivalenti (22kg CO₂/albero/anno)
- Auto tolte dalla strada (4.6t CO₂/auto/anno)
- Giornate di consumo domestico (16kg CO₂/casa/giorno)

## 🏗️ **Architettura Tecnica**

- **Backend**: Go con calcolo deterministico CO₂
- **Frontend**: React con 4 schermate full-screen
- **Configurazione**: JSON singolo per azienda
- **Deploy**: Script automatico per Raspberry Pi
- **Offline**: Zero dipendenze esterne

## 📋 **Per Ogni Cliente**

1. **Esegui `./setup-cliente.sh`** - configurazione interattiva
2. **Build con `./build.sh`** - compila dashboard personalizzata
3. **Deploy su Raspberry Pi** - copia cartella + avvio automatico
4. **Collega a TV** - modalità kiosk automatica

**Risultato**: Dashboard che mostra quanto CO₂ stanno risparmiando con i prodotti SOP, aggiornata in tempo reale, con equivalenze comprensibili e storytelling motivazionale.

## **Modularità**

- **Solo vacche?** → Mostra solo riduzione enterica
- **Solo campi?** → Mostra solo riduzione concimi
- **Solo liquami?** → Mostra solo trattamento SOP  
- **Combinazioni** → Adatta automaticamente le schermate

La dashboard si adatta automaticamente ai prodotti SOP effettivamente utilizzati da ogni azienda.

---

**Obiettivo**: Una soluzione **plug & play** che in 10 minuti può essere personalizzata per qualsiasi azienda agricola e deployata su qualsiasi TV/monitor per mostrare l'impatto ambientale positivo dei prodotti SOP.
