# 📁 Media per Dashboard Cliente

## 📋 **Struttura Directory**

```
farm-media/
├── logos/
│   ├── sop-logo.png          # Logo SOP (principale)
│   ├── sop-logo-white.png    # Logo SOP versione bianca
│   ├── cliente-logo.png      # Logo cliente principale
│   └── cliente-logo-white.png # Logo cliente versione bianca
├── photos/
│   ├── azienda-esterno.jpg   # Foto esterna azienda
│   ├── stalla-interno.jpg    # Foto interna stalla
│   ├── campi-veduta.jpg      # Veduta campi coltivati
│   ├── animali-1.jpg         # Foto animali
│   ├── animali-2.jpg         # Altre foto animali
│   └── prodotti-sop.jpg      # Foto prodotti SOP in uso
└── videos/
    ├── timelapse-campi.mp4   # Timelapse crescita campi
    ├── animali-pascolo.mp4   # Video animali al pascolo
    └── processo-sop.mp4      # Video processo/trattamento SOP
```

## 🎨 **Specifiche Loghi**

### **Logo SOP**
- **Formato**: PNG con sfondo trasparente
- **Risoluzione**: Minimo 512x512px
- **Versioni**: Normale + versione bianca per sfondi scuri
- **Posizione**: Header superiore sinistro

### **Logo Cliente**
- **Formato**: PNG con sfondo trasparente  
- **Risoluzione**: Minimo 512x512px
- **Versioni**: Normale + versione bianca per sfondi scuri
- **Posizione**: Header superiore destro

## 📸 **Specifiche Foto**

### **Formato e Qualità**
- **Formato**: JPG o PNG
- **Risoluzione**: Minimo 1920x1080px (Full HD)
- **Orientamento**: Preferibilmente orizzontale (16:9)
- **Qualità**: Alta risoluzione per TV grandi

### **Tipi di Foto Consigliate**
1. **Foto azienda**: Esterni, ingressi, vedute generali
2. **Foto stalle**: Interni puliti e ordinati
3. **Foto animali**: Capi in buone condizioni, al pascolo
4. **Foto campi**: Vedute dei terreni coltivati
5. **Foto prodotti SOP**: Prodotti in uso, applicazione

## 🎬 **Specifiche Video**

### **Formato Tecnico**
- **Formato**: MP4 (H.264)
- **Risoluzione**: 1920x1080p o superiore
- **Durata**: 30-60 secondi per clip
- **FPS**: 25-30 fps
- **Audio**: Opzionale (spesso disattivato in modalità kiosk)

### **Contenuti Video**
1. **Timelapse**: Crescita campi, processi agricoli
2. **Vita animali**: Pascolo, alimentazione, benessere
3. **Processi SOP**: Applicazione prodotti, trattamenti
4. **Vedute aeree**: Drone dell'azienda (se disponibili)

## 🔧 **Come Aggiungere Media**

1. **Copia i file** nelle directory appropriate
2. **Nomenclatura**: Usa nomi descrittivi e senza spazi
3. **Ricompila** la dashboard: `./build.sh`
4. **I media** saranno automaticamente disponibili via `/media/`

## 📱 **Ottimizzazione per TV**

- **Contrasto alto**: Usa immagini con buon contrasto
- **Colori vivaci**: Evita tonalità troppo tenui
- **Dettagli grandi**: Elementi ben visibili anche a distanza
- **Testo leggibile**: Font grandi e colori contrastanti

---

**💡 Suggerimento**: Per ogni nuovo cliente, personalizza questa cartella con i loro media specifici prima del deploy finale.
