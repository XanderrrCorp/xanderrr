# Faceless Video Workflow

Esta carpeta contiene una skill basada en el formato abierto **Agent Skills**. No está vinculada a Claude Code, Codex ni a un proveedor específico.

## Uso en distintos agentes

1. Comprueba si tu agente admite el formato Agent Skills o skills en carpetas.
2. Si lo admite, instala o copia la carpeta completa `faceless-video-workflow` en la ubicación de skills que documente ese agente.
3. Si no tiene un cargador de skills, adjunta `SKILL.md` y los archivos de `references/` al contexto del agente y pídele que siga esas instrucciones.

Cada agente tiene su propio mecanismo y ubicación de instalación; el formato portable no implica que exista un instalador universal ni que todos los agentes puedan ejecutar todas las tareas. Las capacidades necesarias se comprueban durante el flujo.

## Contenido

- `SKILL.md`: flujo general, adaptable y sin herramientas predeterminadas.
- `references/reference-analysis-prompt.md`: prompt para analizar videos de referencia cuadro por cuadro.
