# Reference Analysis Prompt

Use this prompt when a user provides one or more videos to analyze before planning an original animated video. It produces observations and a general style guide only; it does not create a script or animation.

---

# Prompt para analizar un video de referencia

Analiza el video adjunto como referencia para planear un video animado original. En esta etapa analiza la referencia; no escribas ni modifiques el proyecto de animación ni generes imágenes, voz o video.

## Antes de analizar

Comprueba primero si el agente puede leer el video completo, interpretar imágenes cuadro por cuadro y transcribir el audio. No instales nada si ya cuenta con esas capacidades.

Herramientas de referencia, solo si hace falta cubrir una capacidad:
- **Lectura del archivo, metadatos y extracción de cuadros/audio:** FFmpeg con ffprobe, o una herramienta local equivalente.
- **Interpretación visual de los cuadros:** un modelo o herramienta con visión que pueda revisar las imágenes extraídas en secuencia. FFmpeg extrae y convierte medios, pero no interpreta por sí solo el contenido visual.
- **Transcripción de voz:** reconocimiento de voz integrado en el agente o Whisper/u otro sistema local equivalente, si el video contiene narración y el agente no puede transcribirla directamente.
- **OCR:** Tesseract u otra herramienta equivalente solo si el agente no puede leer con fiabilidad los textos que aparecen en pantalla.

Revisa qué está instalado y qué capacidades ya ofrece el agente. Si falta algo, indica la herramienta mínima necesaria, su función y ubicación de instalación; pide autorización antes de instalarla. Verifica cualquier instalación y no agregues herramientas opcionales por defecto. No subas el video a servicios externos ni de pago sin autorización. Si no se puede instalar o no se autoriza, pide acceso al video, a la secuencia completa de cuadros o a la transcripción que falte. No presentes un análisis parcial como cuadro por cuadro.

Haz una inspección literal cuadro por cuadro del archivo, no un muestreo aproximado de un cuadro por segundo. Analiza la secuencia completa a su frecuencia de cuadros original. Registra la frecuencia de cuadros, duración y método de inspección cuando estén disponibles.

No inventes detalles que no se vean o escuchen. Separa observaciones directas de inferencias y marca la confianza cuando algo sea ambiguo.

## Entrega

### Ubicación de los informes
- Guarda cada informe final en la misma carpeta que contiene el video de referencia correspondiente. No guardes los informes en una carpeta temporal, en la carpeta de descargas ni en otra ubicación predeterminada.
- Usa un nombre reconocible basado en el archivo fuente, por ejemplo, `<nombre-del-video>-analisis.md`. Si analizas varios videos, guarda un informe por video en la carpeta de cada uno; guarda ahí también cualquier informe comparativo.
- No sobrescribas un archivo existente. Si no tienes permiso para escribir en la carpeta, informa al usuario y espera instrucciones antes de guardar en otra ubicación.

### 1. Datos y narración
- Informa duración, resolución y frecuencia de cuadros si puedes obtener esos datos.
- Transcribe la narración con marcas de tiempo; distingue voz, música y efectos. Señala palabras dudosas.
- Resume el gancho, la introducción, el desarrollo, las transiciones y el cierre, explicando cómo se conectan.

### 2. Registro visual cuadro por cuadro
- Recorre todos los cuadros en orden y registra los cambios observables. Para que el informe sea legible, puedes agrupar cuadros consecutivos solo cuando la imagen y la acción permanezcan esencialmente iguales; indica el rango de cuadros y tiempo de cada grupo y detalla cada cuadro donde cambie algo.
- Incluye número de cuadro y tiempo, texto en pantalla (transcripción literal, ubicación y aparición/desaparición), escena y elementos visibles, acción/pose, composición, color/iluminación y cualquier cambio relevante.
- Describe los movimientos de personajes, objetos, fondos y elementos gráficos: qué se mueve, dirección, inicio/fin y duración aproximada.

### 3. Cortes, transiciones y cámara
- Identifica cada corte con cuadro y marca de tiempo de entrada. Cuenta por separado los cortes entre planos y las transiciones (fundido, barrido u otras); no cuentes cambios de luz, textura, texto o movimiento como cortes sin evidencia de cambio de plano.
- Identifica cada evento de movimiento de cámara por separado, con inicio/fin, duración, tipo y dirección (por ejemplo, paneo, inclinación, zoom, travelling, órbita o cámara fija). Cuenta los eventos y aclara si son observados o inferidos; no afirmes parámetros de cámara que el video no permita comprobar.
- Al final, da los totales: cuadros inspeccionados, cortes, transiciones y movimientos de cámara. Explica brevemente el criterio de conteo y cualquier límite que afecte esos totales.

### 4. Ritmo y guía de estilo
- Señala cambios de ritmo, pausas, sincronía entre narración y visuales, y momentos visuales importantes.
- Resume los rasgos generales de animación, composición, color, tipografía y cámara que podrían inspirar una pieza original. No propongas copiar exactamente planos, personajes, textos, diseños ni recursos.

### 5. Límites y resumen
- Indica qué no se pudo verificar y por qué.
- Cierra con una síntesis útil para planear un guion y storyboard originales.

No escribas el guion ni empieces la producción hasta que te lo pida.
