# UkeQuest — Aprende a tocar el Ukelele 🎸

Aplicación web progresiva (**PWA**) en español para aprender a tocar el **ukelele soprano (G-C-E-A)** desde cero, con feedback en tiempo real usando el micrófono del dispositivo y sin necesidad de servidor.

## Funcionalidades principales

- **Ruta de aprendizaje y gamificación**: Camino estructurado de 8 niveles, XP, racha diaria y Repaso Inteligente (SRS).
- **Afinador Soprano + Metrónomo**: Detección de frecuencia en tiempo real (`G4`, `C4`, `E4`, `A4`), aguja visual, tonos de referencia y metrónomo integrado (`4/4` y `3/4`).
- **Acordes con guía clara de dedos**: Diagramas SVG con numeración y color por dedo (`1` Índice, `2` Medio, `3` Anular, `4` Meñique), modo zurdo, audio sintetizado, validación por micrófono (análisis Chroma FFT) y reto de cambios rápidos en 60 segundos.
- **Rasgueos con dedos por golpe**: Patrones esenciales (*Island Strum*, *Pop/Rock*, *Vals 3/4*, *Reggae Chuck*, etc.) indicando en cada flecha qué dedo usar (`P`, `I↓`, `I↑`, `✕ Palma`), más medición de ritmo por micrófono.
- **Punteos y Fingerpicking (`P-I-M-A`)**: Tablatura interactiva con dedo de mano izquierda y derecha en cada nota, y práctica nota a nota con micrófono.
- **Cancionero "All-Time Anthems"**: Guías sincronizadas de acordes y ritmo, clásicos de dominio público con letra completa, transposición, bucles por sección e importador **ChordPro**.
- **Entrenador de oído**: Mini-juego para identificar acordes al oído.

## Trabajar en local

Requisitos: **Node.js 20+** y **npm**.

```bash
# 1. Clonar el repositorio
git clone https://github.com/cuentaparaestaraldia-maker/ukelele-learning.git
cd ukelele-learning

# 2. Instalar dependencias
npm install

# 3. Arrancar en modo desarrollo
npm run dev

# 4. Ejecutar tests unitarios
npx vitest run

# 5. Compilar para producción (PWA)
npm run build
```
