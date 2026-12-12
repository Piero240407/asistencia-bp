# Asistencia OFICINA 2.4G

Control de asistencia sin dependencias ni servidor: abre `index.html` y listo (funciona offline, datos en `localStorage`).

## Reglas de negocio
| Llegada | Incidencia | Desayuno |
|---|---|---|
| Puntual (≤ hora de entrada) | No | Sí (siempre) |
| Tolerancia (1–5 min) | +1 | Sí, solo si el total de incidencias de la quincena es **< 3** |
| Tardanza (> 5 min) | +1 | No |

- Las incidencias se cuentan **por quincena** (01–15 y 16–fin de mes) y se reinician solas.
- Una entrada y una salida por día; la salida exige entrada previa. Salida antes de su horario = *salida temprana*.
- Tolerancia y límite de incidencias son configurables desde el panel de administrador.

## Uso
```bash
open index.html          # app
open "index.html?demo"   # modo demo: simula Wi-Fi, hora y carga datos de ejemplo
npm test                 # 15 tests (node:test, sin dependencias)
npm run simulate         # simula una quincena completa y verifica invariantes
python3 e2e/ui_smoke.py  # prueba E2E en Chromium (requiere: pip install playwright && playwright install chromium)
```
Credenciales demo: admin `1234` (el panel te avisa que lo cambies); personal `1111`, `2222`, `3333`, `4444`.

## Mejoras respecto a la v1
- Lógica pura separada (`src/rules.js`) y **probada**; la v1 estaba mezclada con el HTML.
- PINs con **PBKDF2 + sal** (antes texto plano y mostrados como "pista"); bloqueo 60 s tras 5 fallos.
- **Anti-XSS** (todo dato se escapa) y CSV protegido contra inyección de fórmulas.
- No se puede **re-marcar la entrada** para cambiar la hora (antes sí).
- Cierre de quincena automático por fecha (se eliminó el hack de IDs archivados).
- Sin CDNs (Tailwind, `unpkg@latest`): CSS propio, funciona sin internet. Respaldo y restauración JSON.

## Limitaciones (importante)
- Un navegador **no puede leer el SSID** del Wi-Fi. La red se valida por **IP pública** (configurable, varias IPs).
- Todo corre en el cliente: la hora es la del dispositivo y los datos viven en su `localStorage`. Es adecuado para una oficina pequeña con un equipo compartido; para control real y multi-dispositivo hace falta un backend que fije la hora y guarde los datos.

## Estructura
`index.html` UI · `src/rules.js` reglas/seguridad · `test/` tests unitarios · `e2e/` prueba de UI · `simulate.js` simulación · `.github/workflows/ci.yml` CI en Node 18/20/22.
