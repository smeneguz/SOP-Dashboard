# 📺 Guida Ottimizzazione TV - SOP Dashboard

## 🎯 **Font e Dimensioni Responsive**

La dashboard usa classi Tailwind responsive che si adattano automaticamente:

### **Breakpoints Tailwind**
- `text-6xl` = Base (piccoli schermi)
- `md:text-7xl` = ≥ 768px (tablet, TV piccole 24"-32")
- `lg:text-8xl` = ≥ 1024px (TV medie 40"-55")
- `xl:text-9xl` = ≥ 1280px (TV grandi 65"-75")
- `2xl:text-[12rem]` = ≥ 1536px (TV molto grandi 85"+)

### **Elementi Principali**

#### **Logo Header**
- Base: `h-16` (64px)
- Ottimale per TV 24"-85"
- SVG scalabile automaticamente

#### **Titoli Principali**
- TV 24"-32": `text-6xl` (60px)
- TV 40"-55": `text-7xl` (72px) 
- TV 65"-75": `text-8xl` (96px)
- TV 85"+: `text-9xl` (128px)

#### **Contatori CO₂**
- TV 24"-32": `text-8xl` (96px)
- TV 40"-55": `text-9xl` (128px)
- TV 65"-75": `text-[12rem]` (192px)
- TV 85"+: `text-[16rem]` (256px)

## 📐 **Ottimizzazione per Dimensioni TV**

### **TV Piccole (24"-32") - 1080p**
✅ **Ottimale per:**
- Uffici, sale d'attesa
- Distanza visualizzazione: 1-3 metri

**Caratteristiche:**
- Font base sufficientemente leggibili
- Layout compatto ma chiaro
- Tutti gli elementi visibili

### **TV Medie (40"-55") - 1080p/4K**
✅ **Ottimale per:**
- Ingressi aziendali, showroom
- Distanza visualizzazione: 2-5 metri

**Caratteristiche:**
- Font scaled-up per migliore leggibilità
- Spazi più generosi tra elementi
- Contrasti ottimizzati

### **TV Grandi (65"-75") - 4K**
✅ **Ottimale per:**
- Fiere, eventi, sale riunioni grandi
- Distanza visualizzazione: 3-8 metri

**Caratteristiche:**
- Font molto grandi per distanze maggiori
- Layout expanded con più spazio
- Elementi grafici più prominenti

### **TV Molto Grandi (85"+) - 4K/8K**
✅ **Ottimale per:**
- Installazioni esterne, digital signage
- Distanza visualizzazione: 5-15 metri

**Caratteristiche:**
- Font giganteschi per massima leggibilità
- Layout con ampi spazi bianchi
- Contrasti massimizzati

## 🔧 **Test Ottimizzazione**

### **Test Leggibilità**
1. **Posizionati alla distanza tipica** di visualizzazione
2. **Leggi il contatore CO₂** - deve essere chiaramente leggibile
3. **Verifica i sottotitoli** - devono essere distinguibili
4. **Controlla i loghi** - devono essere nitidi

### **Test Contrasto**
- **Sfondo scuro**: Garantisce leggibilità in ambienti luminosi
- **Testo bianco/colorato**: Contrasto elevato per TV esterne
- **Bordi colorati**: Definiscono chiaramente le aree

### **Test Posizionamento**
- **Header**: Loghi sempre visibili in alto
- **Centro**: Informazioni principali al centro dell'attenzione
- **Footer**: Indicatori di progresso discreti ma visibili

## 📱 **Modalità TV Specifiche**

### **TV in Modalità Landscape (Orizzontale)**
✅ **Layout Ottimizzato**
- Sfrutta la larghezza per contenuti affiancati
- Header con loghi agli estremi
- Contatori centrali con ampio respiro

### **Monitor in Modalità Portrait (Verticale)**
⚠️ **Necessita Adattamento**
- Layout verticale richiederebbe modifiche CSS
- Attualmente ottimizzato per landscape

## 🎨 **Personalizzazione Colori per Ambiente**

### **Ambienti Interni**
- Contrasti standard funzionano bene
- Sfondo scuro riduce affaticamento visivo

### **Ambienti Esterni/Luminosi**
- Aumentare contrasto se necessario
- Considerare colori più saturi
- Testare visibilità in condizioni di luce intensa

### **Ambienti Notturni**
- Ridurre luminosità se possibile
- I colori scuri già ottimizzati per bassa luminosità

## 🔌 **Raccomandazioni Hardware**

### **Raspberry Pi 4/5**
- **RAM**: Minimo 4GB per 4K smooth
- **Scheda Video**: GPU integrata sufficiente
- **Archiviazione**: SSD per prestazioni migliori

### **Cavi e Connessioni**
- **HDMI 2.1**: Per 4K@60fps su TV grandi
- **Ethernet**: Connessione stabile per aggiornamenti
- **Alimentazione**: PSU certificato per stabilità

---

**💡 La dashboard si adatta automaticamente - testa sempre sulla TV reale prima del deployment finale!**
