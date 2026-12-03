#!/usr/bin/env bash
# ╔═══════════════════════════════════════════════════════════════════════════╗
# ║                                                                           ║
# ║   ██████╗  ██████╗ ██████╗ ███████╗ ██████╗  █████╗                       ║
# ║   ██╔══██╗██╔═══██╗██╔══██╗██╔════╝██╔════╝ ██╔══██╗                      ║
# ║   ██████╔╝██║   ██║██║  ██║█████╗  ██║  ███╗███████║                      ║
# ║   ██╔══██╗██║   ██║██║  ██║██╔══╝  ██║   ██║██╔══██║                      ║
# ║   ██████╔╝╚██████╔╝██████╔╝███████╗╚██████╔╝██║  ██║                      ║
# ║   ╚═════╝  ╚═════╝ ╚═════╝ ╚══════╝ ╚═════╝ ╚═╝  ╚═╝                      ║
# ║                                                                           ║
# ║              C O C O A   U S F Q  ·  hoja de comandos                     ║
# ║                                                                           ║
# ╠═══════════════════════════════════════════════════════════════════════════╣
# ║  Auditoría / autoría                                                      ║
# ║                                                                           ║
# ║    Autor      Ismael Zambrano                                             ║
# ║    Equipo     Grupo 1 · Ismael Zambrano, Paula Hidalgo, Amelia Duclos     ║
# ║    Proyecto   Bodega COCOA USFQ · Web Development 3                       ║
# ║    Repo       github.com/AshenThread/bodega-cocoa-usfq                    ║
# ║    Licencia   Uso académico del equipo — no redistribuir sin crédito      ║
# ║                                                                           ║
# ╠═══════════════════════════════════════════════════════════════════════════╣
# ║  Mapa del script     ./scripts/menu.sh                                    ║
# ║                                                                           ║
# ║    [1]  Revisión actual     local + GitHub + checklist Avance             ║
# ║    [2]  Sync repo           add → commit → push → docs/estado.md          ║
# ║    [3]  PRD                 auditoría + plantillas REGLAS-DIAS            ║
# ║    [4–8] Libres             reservadas para siguientes avances            ║
# ║    [9]  Cerrar sesión       guarda estado y sale con checklist            ║
# ║    [0]  Salir               sale sin cerrar sesión                        ║
# ║                                                                           ║
# ╚═══════════════════════════════════════════════════════════════════════════╝
set -euo pipefail

# ─── Rutas y constantes ─────────────────────────────────────────────────────
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SCRIPT_AUTHOR="Ismael Zambrano"
SCRIPT_NAME="menu.sh"
ESTADO_FILE="$ROOT/docs/estado.md"
PRD_FILE="$ROOT/docs/prd/prd.md"
HUECOS_FILE="$ROOT/docs/prd/huecos-prd.md"
CATEGORIES_CSV="$ROOT/catalogo_demo_estudiantes/csv/categories.csv"
REPO_URL="https://github.com/AshenThread/bodega-cocoa-usfq"

# ─── Paleta ANSI (salida en terminal) ───────────────────────────────────────
red()  { printf '\033[0;31m%s\033[0m\n' "$*"; }
grn()  { printf '\033[0;32m%s\033[0m\n' "$*"; }
ylw()  { printf '\033[0;33m%s\033[0m\n' "$*"; }
cyn()  { printf '\033[0;36m%s\033[0m\n' "$*"; }
bold() { printf '\033[1m%s\033[0m\n' "$*"; }

# ─── Utilidades de UI ───────────────────────────────────────────────────────
cls() { clear 2>/dev/null || printf '\n'; }

pause() {
  echo
  if [[ -t 0 ]]; then
    read -r -p "Enter para volver al menú… " _
  fi
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  escribir_estado                                                          │
# │  Regenera docs/estado.md con rama, sync y nota de la sesión.              │
# └───────────────────────────────────────────────────────────────────────────┘
escribir_estado() {
  local nota="${1:-Actualización manual}"
  local branch remote_status dirty ahead behind
  branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo "?")"
  dirty="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
  ahead="$(git rev-list --count @{u}..HEAD 2>/dev/null || echo 0)"
  behind="$(git rev-list --count HEAD..@{u} 2>/dev/null || echo 0)"
  if [[ "$dirty" == "0" && "$ahead" == "0" && "$behind" == "0" ]]; then
    remote_status="Sincronizado con origin/$branch"
  else
    remote_status="Local≠remoto (dirty=$dirty, ahead=$ahead, behind=$behind)"
  fi

  mkdir -p "$(dirname "$ESTADO_FILE")"
  cat > "$ESTADO_FILE" <<EOF
# Estado del proyecto — Bodega COCOA USFQ

- **Actualizado:** $(date '+%Y-%m-%d %H:%M:%S %Z')
- **Nota:** $nota
- **Rama:** \`$branch\`
- **Repo:** $REPO_URL
- **GitHub:** $remote_status
- **Commit:** \`$(git rev-parse --short HEAD 2>/dev/null || echo n/a)\`
- **Scripts (autoría):** $SCRIPT_AUTHOR — \`$SCRIPT_NAME\`

## Entrega actual

Avance #3. Prototipo presentado al cliente (2 dic 2026). Registro: docs/visitas/2026-12-02.md

## Próximo

Presentación final del 16 de diciembre de 2026. Prioridad: docs/visitas/2026-12-02.md
EOF
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  [1]  Revisión actual                                                     │
# │  Snapshot local + sync GitHub + archivos clave + recomendaciones.         │
# └───────────────────────────────────────────────────────────────────────────┘
opcion_1_revision() {
  cls
  bold "════════════════════════════════════════"
  bold "  1 · Revisión actual del proyecto"
  bold "════════════════════════════════════════"
  echo

  cyn "▸ Local"
  echo "  Carpeta: $ROOT"
  echo "  Rama:    $(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo n/a)"
  echo "  Commit:  $(git rev-parse --short HEAD 2>/dev/null || echo n/a)"
  echo

  cyn "▸ Working tree"
  if [[ -z "$(git status --porcelain 2>/dev/null)" ]]; then
    grn "  Sin cambios pendientes."
  else
    ylw "  Hay cambios sin commitear:"
    git status -sb
    echo
    git status --short
  fi
  echo

  cyn "▸ Sync con GitHub"
  git fetch origin --quiet 2>/dev/null || ylw "  No se pudo hacer fetch (¿red/auth?)."
  if git rev-parse --abbrev-ref '@{u}' >/dev/null 2>&1; then
    local ahead behind
    ahead="$(git rev-list --count @{u}..HEAD 2>/dev/null || echo 0)"
    behind="$(git rev-list --count HEAD..@{u} 2>/dev/null || echo 0)"
    echo "  Remoto:  $(git rev-parse --abbrev-ref '@{u}')"
    echo "  Ahead:   $ahead  |  Behind: $behind"
    if [[ "$ahead" == "0" && "$behind" == "0" ]]; then
      grn "  Sincronizado con origin."
    elif [[ "$ahead" != "0" ]]; then
      ylw "  Hay commits locales sin push. Usa opción 2."
    elif [[ "$behind" != "0" ]]; then
      ylw "  El remoto tiene commits que no tienes. Haz pull antes de seguir."
    fi
  else
    ylw "  Sin upstream configurado."
  fi
  echo

  cyn "▸ GitHub (gh)"
  if command -v gh >/dev/null 2>&1; then
    gh repo view --json nameWithOwner,url,visibility,updatedAt,defaultBranchRef \
      --jq '"  Repo:        \(.nameWithOwner)\n  URL:         \(.url)\n  Visibilidad: \(.visibility)\n  Default:     \(.defaultBranchRef.name)\n  Updated:     \(.updatedAt)"' \
      2>/dev/null || ylw "  No se pudo consultar gh repo view."
  else
    ylw "  gh CLI no está instalado."
  fi
  echo

  cyn "▸ Archivos clave Avance #3"
  local ok=0 miss=0
  for f in \
    README.md \
    AGENTS.md \
    DESIGN.md \
    docs/prd/prd.md \
    docs/deuda-tecnica.md \
    docs/visitas/2026-12-02.md \
    docs/backlog/README.md \
    docs/specs/README.md \
    docs/diseno/brand-board.html \
    docs/diseno/brand-board.jpg
  do
    if [[ -f "$f" ]]; then
      grn "  ✓ $f"
      ok=$((ok + 1))
    else
      red "  ✗ FALTA $f"
      miss=$((miss + 1))
    fi
  done
  echo

  cyn "▸ Recomendaciones"
  if [[ "$miss" -gt 0 ]]; then
    red "  • Completa los archivos faltantes antes de entregar."
  else
    grn "  • Estructura de Avance #3 completa en local."
  fi
  if [[ -n "$(git status --porcelain 2>/dev/null)" ]]; then
    ylw "  • Hay cambios locales: usa [2] para subirlos a GitHub."
  fi
  ylw "  • Para D2L: sube el enlace $REPO_URL (un integrante, en nombre del equipo)."
  ylw "  • Plazo Avance #3: 2 dic 2026, 23:59. Tiene que incluir docs/visitas/2026-12-02.md."
  echo "  • Siguiente: presentación final, 16 dic 2026."
  if [[ -f "$ESTADO_FILE" ]]; then
    echo
    cyn "▸ Último estado registrado"
    sed 's/^/  /' "$ESTADO_FILE" | head -n 12
  fi

  pause
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  [2]  Actualizar repo y estado                                            │
# │  Flujo: fetch → add → commit → push → docs/estado.md                      │
# └───────────────────────────────────────────────────────────────────────────┘
opcion_2_actualizar() {
  cls
  bold "════════════════════════════════════════"
  bold "  2 · Actualizar repo y estado"
  bold "════════════════════════════════════════"
  echo

  git fetch origin --quiet 2>/dev/null || true
  git status -sb
  echo

  if [[ -z "$(git status --porcelain 2>/dev/null)" ]]; then
    if [[ "$(git rev-list --count @{u}..HEAD 2>/dev/null || echo 0)" == "0" ]]; then
      grn "Nada que subir: ya está sincronizado."
      escribir_estado "Revisión sin cambios — ya sincronizado"
      grn "Estado actualizado en docs/estado.md"
      pause
      return
    fi
  fi

  echo "Se hará: add → commit (si hay cambios) → push → docs/estado.md"
  read -r -p "Mensaje de commit (Enter = mensaje automático): " msg
  if [[ -z "${msg// }" ]]; then
    msg="Actualiza la entrega del Avance #3 y el estado del proyecto."
  fi

  git add -A
  if [[ -n "$(git status --porcelain 2>/dev/null)" ]]; then
    # ── Commit: autor = identidad Git local (sin Co-authored-by de IA) ──
    if git commit -m "$msg"; then
      grn "Commit creado: $(git rev-parse --short HEAD)"
      echo "Autor: $(git log -1 --format='%an <%ae>')"
    else
      red "Falló el commit."
      pause
      return
    fi
  else
    ylw "No había cambios nuevos para commit."
  fi

  if git push -u origin HEAD; then
    grn "Push OK → $REPO_URL"
  else
    red "Falló el push. Revisa auth/red."
    pause
    return
  fi

  escribir_estado "Repo actualizado vía menú opción 2"
  # ── Si estado.md quedó dirty → segundo commit mínimo + push ──
  if [[ -n "$(git status --porcelain docs/estado.md 2>/dev/null)" ]]; then
    git add docs/estado.md
    git commit -m "Actualiza docs/estado.md tras sync." || true
    git push || true
  fi

  grn "Listo. Estado en docs/estado.md"
  pause
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  [9]  Cerrar sesión                                                       │
# │  Avisa si hay trabajo sin push, registra estado y checklist de salida.    │
# └───────────────────────────────────────────────────────────────────────────┘
opcion_9_cerrar() {
  cls
  bold "════════════════════════════════════════"
  bold "  9 · Cerrar sesión de trabajo"
  bold "════════════════════════════════════════"
  echo

  if [[ -n "$(git status --porcelain 2>/dev/null)" ]] || \
     [[ "$(git rev-list --count @{u}..HEAD 2>/dev/null || echo 0)" != "0" ]]; then
    red "Hay trabajo sin guardar en GitHub."
    git status -sb
    echo
    read -r -p "¿Guardar ahora con la opción 2? [s/N]: " ans
    if [[ "${ans:-}" =~ ^[sS]$ ]]; then
      opcion_2_actualizar
    else
      ylw "No se subió nada. Los cambios siguen solo en local."
      echo
      read -r -p "¿Cerrar igual? [s/N]: " ans2
      if [[ ! "${ans2:-}" =~ ^[sS]$ ]]; then
        echo "Cancelado. Sigues en el menú."
        pause
        return
      fi
    fi
  else
    grn "Todo guardado y sincronizado con GitHub."
  fi

  escribir_estado "Sesión cerrada — listo para continuar después"
  if [[ -n "$(git status --porcelain docs/estado.md 2>/dev/null)" ]]; then
    git add docs/estado.md
    git commit -m "Registra cierre de sesión en docs/estado.md." || true
    git push || true
  fi

  echo
  bold "Checklist antes de cerrar Cursor"
  grn "  1. Guarda archivos abiertos: Cmd+S / Cmd+Option+S"
  grn "  2. Repo: $REPO_URL"
  grn "  3. Para la siguiente sesión: abre esta carpeta y corre:"
  echo "       ./scripts/menu.sh"
  echo
  ylw "Puedes cerrar Cursor con seguridad (Cmd+Q)."
  echo
  bold "Saliendo del menú…"
  exit 0
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  [4–8]  Slots libres                                                      │
# │  Placeholder hasta que lleguen más flujos del MVP.                        │
# └───────────────────────────────────────────────────────────────────────────┘
opcion_libre() {
  local n="$1"
  cls
  ylw "Opción [$n] libre — reservada para más adelante."
  pause
}

# ═══════════════════════════════════════════════════════════════════════════
#  [3]  PRD — auditoría + plantillas
# ═══════════════════════════════════════════════════════════════════════════

# ── Auditoría rápida de prd.md / huecos / categorías ───────────────────────
prd_audit() {
  cyn "▸ Archivos"
  for f in "$PRD_FILE" "$HUECOS_FILE" "$CATEGORIES_CSV"; do
    if [[ -f "$f" ]]; then
      grn "  ✓ ${f#$ROOT/}"
    else
      red "  ✗ FALTA ${f#$ROOT/}"
    fi
  done
  echo

  cyn "▸ Secciones clave en prd.md"
  if [[ -f "$PRD_FILE" ]]; then
    if grep -q 'PRD:REGLAS-DIAS' "$PRD_FILE"; then
      grn "  ✓ Bloque PRD:REGLAS-DIAS"
    else
      ylw "  · Falta bloque PRD:REGLAS-DIAS (plantilla)"
    fi
    if grep -q 'PRD:PREGUNTAS' "$PRD_FILE"; then
      grn "  ✓ Bloque PRD:PREGUNTAS"
    else
      ylw "  · Falta bloque PRD:PREGUNTAS (plantilla)"
    fi
    if grep -q 'PRD:INFRA' "$PRD_FILE"; then
      grn "  ✓ Bloque PRD:INFRA (Supabase/Render)"
    else
      ylw "  · Falta bloque PRD:INFRA (plantilla)"
    fi
    if grep -qiE 'assets|stock_items|kits' "$PRD_FILE"; then
      grn "  ✓ Menciona assets / stock_items / kits"
    else
      ylw "  · No menciona tipos de unidad del catálogo"
    fi
    if grep -qiE 'aprobar|rechaz' "$PRD_FILE"; then
      grn "  ✓ Menciona aprobación/rechazo admin"
    else
      red "  ✗ No menciona aprobación/rechazo"
    fi
    if grep -qi 'pedido multi' "$PRD_FILE" || grep -qi 'multi-ítem' "$PRD_FILE"; then
      grn "  ✓ Pedido multi-ítem documentado"
    else
      ylw "  · Reforzar pedido multi-ítem"
    fi
  fi
  echo

  cyn "▸ Huecos abiertos (docs/prd/huecos-prd.md)"
  if [[ -f "$HUECOS_FILE" ]]; then
    local abiertos
    abiertos="$(grep -E '\| H[0-9]+ \|' "$HUECOS_FILE" | grep -c '| Abierto |' || true)"
    echo "  Abiertos: $abiertos"
    echo
    grep -E '\| H[0-9]+ \|' "$HUECOS_FILE" | grep '| Abierto |' | head -n 5 | while IFS= read -r line; do
      echo "  · $line"
    done
  else
    red "  Sin archivo de huecos."
  fi
}

# ── Inserta/refresca bloque <!-- PRD:REGLAS-DIAS --> desde categories.csv ──
prd_apply_templates() {
  if [[ ! -f "$PRD_FILE" ]]; then
    red "No existe $PRD_FILE"
    return 1
  fi
  if [[ ! -f "$CATEGORIES_CSV" ]]; then
    red "No existe $CATEGORIES_CSV"
    return 1
  fi

  python3 - "$PRD_FILE" "$CATEGORIES_CSV" "$HUECOS_FILE" <<'PY'
import csv, re, sys
from datetime import date
from pathlib import Path

prd_path = Path(sys.argv[1])
cats_path = Path(sys.argv[2])
huecos_path = Path(sys.argv[3])
text = prd_path.read_text(encoding="utf-8")

if "Confirmado 2026-12-02" in text:
    print("SKIP: la matriz ya tiene la confirmación del 2026-12-02. No se pisan las celdas.")
    raise SystemExit(0)

# ── Categorías del catálogo demo (UTF-8-SIG por si hay BOM) ──
rows = []
with cats_path.open(encoding="utf-8-sig", newline="") as f:
    for row in csv.DictReader(f):
        name = (row.get("name") or "").strip()
        if name:
            rows.append(name)

table_lines = [
    "| Categoría | Días retiro permitidos | Días devolución permitidos | Notas | Estado |",
    "|-----------|------------------------|----------------------------|-------|--------|",
]
for name in rows:
    note = "Cliente: ejemplo no devolver sábados" if name == "Cámaras" else ""
    table_lines.append(f"| {name} | PENDIENTE | PENDIENTE | {note} | Abierto |")
table_lines.append(
    "| *(default sin regla)* | Lun–Vie (supuesto) | Lun–Vie (supuesto) | Hasta confirmar | Supuesto |"
)
table = "\n".join(table_lines)

block = f"""<!-- PRD:REGLAS-DIAS -->
### 4.4 Matriz de días de retiro y devolución (por categoría)

Fuente de categorías: `catalogo_demo_estudiantes` ({len(rows)} categorías).  
**No inventar valores del cliente:** celdas en `PENDIENTE` hasta confirmar.  
**Supuesto temporal:** si una categoría no tiene regla, se asume **Lun–Vie** para retiro y devolución.

{table}

Checklist operativo de pendientes: [`docs/prd/huecos-prd.md`](huecos-prd.md).
<!-- /PRD:REGLAS-DIAS -->"""

pattern = re.compile(
    r"<!-- PRD:REGLAS-DIAS -->.*?<!-- /PRD:REGLAS-DIAS -->",
    re.S,
)
if pattern.search(text):
    text = pattern.sub(block, text)
    action = "actualizado"
else:
    # ── Primera vez: insertar antes de «## 5. Fuera de alcance» ──
    m = re.search(r"\n## 5\. Fuera de alcance", text)
    if m:
        text = text[: m.start()] + "\n" + block + "\n" + text[m.start() :]
    else:
        text = text.rstrip() + "\n\n" + block + "\n"
    action = "insertado"

meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
]
hoy = date.today()
fecha_es = f"{hoy.day} de {meses[hoy.month - 1]} de {hoy.year}"
text = re.sub(r"\*\*Fecha:\*\*.*", f"**Fecha:** {fecha_es}", text, count=1)
text = re.sub(
    r"\*\*Versión:\*\*.*",
    "**Versión:** 1.2 (ciclo de estados, reglas con cifras, prioridad 2 dic)",
    text,
    count=1,
)

prd_path.write_text(text, encoding="utf-8")

if huecos_path.exists():
    h = huecos_path.read_text(encoding="utf-8")
    stamp = date.today().isoformat()
    h2, n = re.subn(
        r"\*\*Última revisión menú \[3\]:\*\*.*",
        f"**Última revisión menú [3]:** {stamp} (plantilla REGLAS-DIAS {action})",
        h,
        count=1,
    )
    if n:
        huecos_path.write_text(h2, encoding="utf-8")

print(f"OK: bloque REGLAS-DIAS {action} ({len(rows)} categorías).")
PY
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  [3]  Actualizar PRD                                                      │
# │  Corre auditoría, lista huecos abiertos y opcionalmente aplica plantillas.│
# └───────────────────────────────────────────────────────────────────────────┘
opcion_3_prd() {
  cls
  bold "════════════════════════════════════════"
  bold "  3 · Actualizar PRD (auditoría + plantillas)"
  bold "════════════════════════════════════════"
  echo
  echo "  Autoría script: $SCRIPT_AUTHOR"
  echo

  prd_audit
  echo

  cyn "▸ Top pendientes para ir llenando"
  if [[ -f "$HUECOS_FILE" ]]; then
    grep -E '\| H[0-9]+ \|' "$HUECOS_FILE" | grep '| Abierto |' | head -n 5 | sed 's/^/  /'
  fi
  echo
  ylw "  Confirmado con cliente: pedido multi-ítem + admin aprueba/rechaza (manual)."
  echo

  local ans="n"
  read -r -p "¿Aplicar/refrescar plantillas al PRD ahora? [s/N]: " ans || true

  if [[ "${ans:-}" =~ ^[sS]$ ]]; then
    echo
    if prd_apply_templates; then
      grn "Plantillas aplicadas."
      echo
      prd_audit
    else
      red "No se pudieron aplicar las plantillas."
    fi
  else
    ylw "Sin cambios de plantilla. Revisa docs/prd/huecos-prd.md y completa a mano."
  fi

  echo
  cyn "▸ Siguiente"
  echo "  1. La matriz de días quedó confirmada el 2026-12-02. La opción de plantilla no la pisa."
  echo "  2. Las decisiones nuevas van a docs/prd/prd.md y a docs/visitas/2026-12-02.md."
  echo "  3. Usa [2] para commit + push a GitHub."
  pause
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  Menú principal                                                           │
# │  Caja ASCII + opciones numeradas. Se redibuja en cada vuelta del loop.    │
# └───────────────────────────────────────────────────────────────────────────┘
mostrar_menu() {
  cls
  bold "╔════════════════════════════════════════╗"
  bold "║   Bodega COCOA USFQ · hoja de comandos ║"
  bold "╚════════════════════════════════════════╝"
  echo
  printf "  Autoría scripts: "
  grn "$SCRIPT_AUTHOR"
  echo "  Archivo: scripts/$SCRIPT_NAME"
  echo
  echo "  [1] Revisión actual (local + GitHub + recomendaciones)"
  echo "  [2] Actualizar repo y estado"
  echo "  [3] Actualizar PRD (auditoría + plantillas)"
  echo "  [4] (libre)"
  echo "  [5] (libre)"
  echo "  [6] (libre)"
  echo "  [7] (libre)"
  echo "  [8] (libre)"
  echo "  [9] Cerrar sesión (guardar y salir)"
  echo "  [0] Salir del menú"
  echo
  printf "Elige una opción: "
}

# ┌───────────────────────────────────────────────────────────────────────────┐
# │  main                                                                     │
# │  Valida repo git y despacha al loop interactivo.                          │
# └───────────────────────────────────────────────────────────────────────────┘
main() {
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    red "No es un repo git: $ROOT"
    exit 1
  fi

  while true; do
    mostrar_menu
    read -r op
    case "${op:-}" in
      1) opcion_1_revision ;;
      2) opcion_2_actualizar ;;
      3) opcion_3_prd ;;
      4|5|6|7|8) opcion_libre "$op" ;;
      9) opcion_9_cerrar ;;
      0) echo "Hasta luego."; exit 0 ;;
      *) ylw "Opción no válida."; sleep 1 ;;
    esac
  done
}

main "$@"
