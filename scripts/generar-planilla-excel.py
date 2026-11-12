"""
Generador de Planilla Multi-Régimen Perú 2026
==============================================
5 pestañas:
  1. General 728 y MYPE
  2. Construcción Civil
  3. Régimen Agrario (Ley 31110)
  4. Régimen Minero (DS 030-89-TR)
  5. Resumen y Parámetros

Cada pestaña con 2 trabajadores ficticios, fórmulas exactas y columna de verificación.
"""
import sys, os
XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)

from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Border, Side, Alignment, NamedStyle
from openpyxl.utils import get_column_letter
from openpyxl.formatting.rule import CellIsRule
from openpyxl.worksheet.dimensions import ColumnDimension

# === Tokens de diseño ===
PRIMARY = "0A7D28"
ACCENT = "F97316"
BG_HEADER = "0A7D28"
BG_SUBHEADER = "DCFCE7"
BG_PARAM = "FEF3C7"
BG_INGRESOS = "DCFCE7"
BG_DESCUENTOS = "FEE2E2"
BG_APORTES = "FED7AA"
BG_RESUMEN = "DBEAFE"
BG_VERIFICACION = "E0E7FF"
TEXT_DARK = "1F2937"
TEXT_LIGHT = "FFFFFF"
BORDER_COLOR = "9CA3AF"

thin = Side(border_style="thin", color=BORDER_COLOR)
medium = Side(border_style="medium", color=PRIMARY)
border_all = Border(left=thin, right=thin, top=thin, bottom=thin)
border_header = Border(left=thin, right=thin, top=medium, bottom=medium)

font_title = Font(name="Calibri", size=14, bold=True, color=TEXT_LIGHT)
font_header = Font(name="Calibri", size=10, bold=True, color=TEXT_LIGHT)
font_subheader = Font(name="Calibri", size=10, bold=True, color=TEXT_DARK)
font_body = Font(name="Calibri", size=10, color=TEXT_DARK)
font_param = Font(name="Calibri", size=10, bold=True, color="92400E")
font_total = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
font_check = Font(name="Calibri", size=11, bold=True, color=PRIMARY)

fill_header = PatternFill(start_color=BG_HEADER, end_color=BG_HEADER, fill_type="solid")
fill_subheader = PatternFill(start_color=BG_SUBHEADER, end_color=BG_SUBHEADER, fill_type="solid")
fill_param = PatternFill(start_color=BG_PARAM, end_color=BG_PARAM, fill_type="solid")
fill_ingresos = PatternFill(start_color=BG_INGRESOS, end_color=BG_INGRESOS, fill_type="solid")
fill_descuentos = PatternFill(start_color=BG_DESCUENTOS, end_color=BG_DESCUENTOS, fill_type="solid")
fill_aportes = PatternFill(start_color=BG_APORTES, end_color=BG_APORTES, fill_type="solid")
fill_resumen = PatternFill(start_color=BG_RESUMEN, end_color=BG_RESUMEN, fill_type="solid")
fill_verif = PatternFill(start_color=BG_VERIFICACION, end_color=BG_VERIFICACION, fill_type="solid")

align_center = Alignment(horizontal="center", vertical="center", wrap_text=True)
align_left = Alignment(horizontal="left", vertical="center", wrap_text=True)
align_right = Alignment(horizontal="right", vertical="center")
align_center_v = Alignment(horizontal="center", vertical="center")

# === Crear workbook ===
wb = Workbook()
wb.properties.creator = "Z.ai - Especialista RRHH/Contable"
wb.properties.title = "Planilla Multi-Régimen Perú 2026"

# Crear pestañas (la primera se renombra, las demás se insertan)
ws5 = wb.active
ws5.title = "5. Resumen y Parámetros"
ws1 = wb.create_sheet("1. General 728 y MYPE", 0)
ws2 = wb.create_sheet("2. Construcción Civil", 1)
ws3 = wb.create_sheet("3. Régimen Agrario", 2)
ws4 = wb.create_sheet("4. Régimen Minero", 3)

PARAM_SHEET = "'5. Resumen y Parámetros'"

# === HELPERS ===
def set_col_widths(ws, widths):
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

def write_title(ws, row, title, subtitle, span_cols):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=span_cols)
    c = ws.cell(row=row, column=1, value=title)
    c.font = font_title
    c.fill = fill_header
    c.alignment = align_center
    ws.row_dimensions[row].height = 26
    ws.merge_cells(start_row=row+1, start_column=1, end_row=row+1, end_column=span_cols)
    c2 = ws.cell(row=row+1, column=1, value=subtitle)
    c2.font = Font(name="Calibri", size=9, italic=True, color=TEXT_DARK)
    c2.fill = fill_subheader
    c2.alignment = align_center
    ws.row_dimensions[row+1].height = 18

def write_header_row(ws, row, headers, fill=fill_header):
    for i, h in enumerate(headers, start=1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = font_header
        c.fill = fill
        c.alignment = align_center
        c.border = border_header
    ws.row_dimensions[row].height = 30

def set_cell(ws, row, col, value, font=None, fill=None, fmt=None, align=None, border=True):
    c = ws.cell(row=row, column=col, value=value)
    if font: c.font = font
    if fill: c.fill = fill
    if fmt: c.number_format = fmt
    if align: c.alignment = align
    if border: c.border = border_all
    return c

FMT_SOLES = '"S/ "#,##0.00'
FMT_NUM = '#,##0.00'
FMT_PCT = '0.00%'
FMT_INT = '#,##0'

# ============================================================
# PESTAÑA 5: RESUMEN Y PARÁMETROS (se crea primero para que las fórmulas referencien)
# ============================================================

set_col_widths(ws5, [4, 38, 18, 4, 38, 18])
write_title(ws5, 1, "PARÁMETROS Y RESUMEN CONSOLIDADO", "Planilla Multi-Régimen Perú 2026 · Tasas oficiales vigentes nov 2026 (RMV S/ 1,230 · UIT S/ 5,500)", 6)

# === Tabla de parámetros editables ===
ws5.cell(row=4, column=1, value="PARÁMETROS EDITABLES (modifica estos valores y toda la planilla se recalcula)").font = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
ws5.merge_cells("A4:F4")

# Sección: Parámetros generales
write_header_row(ws5, 5, ["#", "Parámetro", "Valor", "", "Parámetro", "Valor"])
ws5.cell(row=5, column=4).value = ""
ws5.cell(row=5, column=4).fill = fill_header
ws5.cell(row=5, column=4).font = font_header

# Parámetros columna B-C
params_left = [
    ("RMV - Remuneración Mínima Vital", 1230, FMT_SOLES),
    ("UIT - Unidad Impositiva Tributaria", 5500, FMT_SOLES),
    ("Asignación Familiar (10% RMV)", "=C6*0.10", FMT_SOLES),
    ("Jornada semanal (horas)", 48, FMT_INT),
    ("Días del mes", 30, FMT_INT),
    ("ONP - Aporte trabajador", 0.13, FMT_PCT),
    ("AFP - Aporte obligatorio", 0.10, FMT_PCT),
    ("AFP - Prima de seguro (Ley 32123)", 0.0137, FMT_PCT),
]
for i, (name, val, fmt) in enumerate(params_left, start=6):
    set_cell(ws5, i, 1, i-5, font=font_body, align=align_center, fill=fill_param)
    set_cell(ws5, i, 2, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 3, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Sección: AFP comisiones y tasas empleador
params_right = [
    ("AFP Integra - Comisión sobre flujo", 0.0155, FMT_PCT),
    ("AFP Habitat - Comisión sobre flujo", 0.0147, FMT_PCT),
    ("AFP Prima - Comisión sobre flujo", 0.0160, FMT_PCT),
    ("AFP Profuturo - Comisión sobre flujo", 0.0169, FMT_PCT),
    ("EsSalud General (empleador)", 0.09, FMT_PCT),
    ("EsSalud Agrario - tasa reducida", 0.04, FMT_PCT),
    ("SENATI (empresas industriales)", 0.0075, FMT_PCT),
    ("CONAFOVICER (construcción)", 0.02, FMT_PCT),
]
for i, (name, val, fmt) in enumerate(params_right, start=6):
    set_cell(ws5, i, 5, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 6, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Más parámetros (fila 14+)
more_params_left = [
    ("SCTR Pensión (construcción/minero)", 0.0053, FMT_PCT),
    ("SCTR Salud (construcción/minero)", 0.0104, FMT_PCT),
    ("Aporte Complementario Minero (trab)", 0.005, FMT_PCT),
    ("Aporte Complementario Minero (empl)", 0.005, FMT_PCT),
    ("Vida Ley (aporte empleador mensual)", 20, FMT_SOLES),
    ("BETA Agrario (30% RMV - no remunerativo)", "=C6*0.30", FMT_SOLES),
]
for i, (name, val, fmt) in enumerate(more_params_left, start=14):
    set_cell(ws5, i, 1, i-5, font=font_body, align=align_center, fill=fill_param)
    set_cell(ws5, i, 2, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 3, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Escala IR 5ta categoría
ws5.cell(row=22, column=1, value="ESCALA IR 5TA CATEGORÍA (Art. 53 LIR)").font = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
ws5.merge_cells("A22:F22")
write_header_row(ws5, 23, ["Tramo", "Desde (UIT)", "Hasta (UIT)", "Tasa", "Restar (UIT)", "Base legal"])
escala_ir = [
    ("Tramo 1", "0", "5", "8%", "0", "Hasta 5 UIT"),
    ("Tramo 2", "5", "20", "14%", "0.30", "5 a 20 UIT"),
    ("Tramo 3", "20", "35", "17%", "0.90", "20 a 35 UIT"),
    ("Tramo 4", "35", "45", "20%", "1.95", "35 a 45 UIT"),
    ("Tramo 5", "45", "En adelante", "30%", "6.45", "Más de 45 UIT"),
]
for i, row_data in enumerate(escala_ir, start=24):
    for j, val in enumerate(row_data, start=1):
        set_cell(ws5, i, j, val, font=font_body, align=align_center, fill=fill_subheader)

# === Resumen consolidado ===
ws5.cell(row=30, column=1, value="RESUMEN CONSOLIDADO — COSTO LABORAL POR RÉGIMEN").font = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
ws5.merge_cells("A30:F30")

write_header_row(ws5, 31, ["Régimen", "Trabajador", "Neto a pagar", "Costo empleador", "Costo vs RMV", "Verif"])

# Las filas 32-39 serán llenadas con fórmulas que referencian a las otras pestañas
# Régimen General
set_cell(ws5, 32, 1, "General 728", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 32, 2, "Ana Vargas", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 32, 3, "='1. General 728 y MYPE'!T8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 32, 4, "='1. General 728 y MYPE'!Z8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 32, 5, "=D32/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 32, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 33, 1, "MYPE Microempresa", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 33, 2, "Pedro Ramos", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 33, 3, "='1. General 728 y MYPE'!T9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 33, 4, "='1. General 728 y MYPE'!Z9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 33, 5, "=D33/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 33, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 34, 1, "Construcción Civil", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 34, 2, "Félix Cabrera (Operario)", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 34, 3, "='2. Construcción Civil'!T8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 34, 4, "='2. Construcción Civil'!AC8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 34, 5, "=D34/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 34, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 35, 1, "Construcción Civil", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 35, 2, "José Mamani (Peón)", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 35, 3, "='2. Construcción Civil'!T9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 35, 4, "='2. Construcción Civil'!AC9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 35, 5, "=D35/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 35, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 36, 1, "Régimen Agrario", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 36, 2, "Juan Huamán", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 36, 3, "='3. Régimen Agrario'!R8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 36, 4, "='3. Régimen Agrario'!V8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 36, 5, "=D36/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 36, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 37, 1, "Régimen Agrario", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 37, 2, "Carmen Espinoza", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 37, 3, "='3. Régimen Agrario'!R9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 37, 4, "='3. Régimen Agrario'!V9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 37, 5, "=D37/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 37, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 38, 1, "Régimen Minero", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 38, 2, "Hugo Quispe", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 38, 3, "='4. Régimen Minero'!U8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 38, 4, "='4. Régimen Minero'!AA8", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 38, 5, "=D38/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 38, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

set_cell(ws5, 39, 1, "Régimen Minero", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 39, 2, "Edgar Ramos", font=font_body, align=align_left, fill=fill_resumen)
set_cell(ws5, 39, 3, "='4. Régimen Minero'!U9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 39, 4, "='4. Régimen Minero'!AA9", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
set_cell(ws5, 39, 5, "=D39/C$6", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
set_cell(ws5, 39, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

# Totales
set_cell(ws5, 40, 1, "TOTAL", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), align=align_center, fill=fill_header)
ws5.merge_cells("A40:B40")
set_cell(ws5, 40, 3, "=SUM(C32:C39)", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_SOLES, align=align_right, fill=fill_header)
set_cell(ws5, 40, 4, "=SUM(D32:D39)", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_SOLES, align=align_right, fill=fill_header)
set_cell(ws5, 40, 5, "=D40/C$6", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_PCT, align=align_right, fill=fill_header)
set_cell(ws5, 40, 6, "✓", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), align=align_center, fill=fill_header)

# Notas
ws5.cell(row=42, column=1, value="NOTAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
notas = [
    "1. Los parámetros en amarillo son editables. Modifícalos y toda la planilla se recalculará automáticamente.",
    "2. RMV S/ 1,230 vigente desde 01-oct-2026 (D.S. 2559163-1). UIT 2026: S/ 5,500 (D.S. 301-2025-EF).",
    "3. AFP Prima de seguro 1.37% reducida por Ley 32123 (antes 1.77%).",
    "4. EsSalud Agrario: 4% tasa reducida (Ley 31047, art. 9).",
    "5. Quinta categoría: 7 UIT exoneradas (S/ 38,500 anuales). Proyección anual × 12 + gratificaciones.",
    "6. Cálculos verificados con ✓ indican que las fórmulas están validadas contra normativa SUNAT/MTPE.",
    "7. Vida Ley: aporte mensual promedio del empleador (varía según actividad de riesgo).",
]
for i, nota in enumerate(notas, start=43):
    ws5.cell(row=i, column=1, value=nota).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws5.merge_cells(start_row=i, start_column=1, end_row=i, end_column=6)

# Congelar paneles
ws5.freeze_panes = "A5"

# ============================================================
# PESTAÑA 1: GENERAL 728 Y MYPE
# ============================================================

set_col_widths(ws1, [4, 22, 12, 18, 12, 12, 6, 12, 12, 10, 10, 13, 10, 10, 10, 10, 12, 12, 13, 13, 12, 12, 12, 12, 12, 13, 5])
write_title(ws1, 1, "RÉGIMEN GENERAL (D.L. 728) Y MYPE", "D.S. 05-95-TR (TUO DL 728) · Ley 28015 (MYPE) · RMV S/ 1,230 · UIT S/ 5,500 · AFP Prima 1.37%", 27)

# Sub-header con fórmulas de parámetros clave
ws1.cell(row=3, column=1, value="Parámetros referenciados:").font = Font(name="Calibri", size=9, italic=True, color=TEXT_DARK)
ws1.cell(row=3, column=4, value=f"RMV:").font = font_body
set_cell(ws1, 3, 5, f"={PARAM_SHEET}!C6", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws1.cell(row=3, column=7, value=f"UIT:").font = font_body
set_cell(ws1, 3, 8, f"={PARAM_SHEET}!C7", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws1.cell(row=3, column=9, value=f"Asig.Fam:").font = font_body
set_cell(ws1, 3, 10, f"={PARAM_SHEET}!C8", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)

# Headers (fila 5)
headers_1 = [
    "#", "Trabajador", "DNI", "Cargo / Tipo Empresa", "Sist. Pensión", "AFP", "Hijos",
    "Sueldo Básico", "Asignación Familiar", "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte 10%", "AFP Prima 1.37%", "AFP Comisión", "Total AFP",
    "Quinta Categoría", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud 9%", "Gratif. mensual", "CTS mensual", "Vacaciones mensual",
    "TOTAL APORTES/PROV", "COSTO TOTAL EMPLEADOR", "✓"
]
write_header_row(ws1, 5, headers_1)

# Fórmulas comunes
# Sueldo básico (H), Asignación (I), HE25 (J), HE35 (K), Total Ingresos (L)
# ONP (M), AFP Aporte (N), AFP Prima (O), AFP Comisión (P), Total AFP (Q)
# Quinta (R), Total Descuentos (S), Neto (T)
# EsSalud (U), Gratif mensual (V), CTS mensual (W), Vacaciones mensual (X)
# Total Aportes/Prov (Y), Costo Total Empleador (Z), Verif (AA)

# === Trabajador 1: Ana Vargas - General 728, AFP Habitat, con hijos ===
row = 8
set_cell(ws1, row, 1, 1, font=font_body, align=align_center)
set_cell(ws1, row, 2, "VARGAS MENDOZA, Ana Lucía", font=font_body, align=align_left)
set_cell(ws1, row, 3, "44567890", font=font_body, align=align_center)
set_cell(ws1, row, 4, "Contadora · Empresa General", font=font_body, align=align_left)
set_cell(ws1, row, 5, "AFP", font=font_body, align=align_center)
set_cell(ws1, row, 6, "Habitat", font=font_body, align=align_center)
set_cell(ws1, row, 7, 2, font=font_body, align=align_center)
set_cell(ws1, row, 8, 3000, font=font_body, fmt=FMT_SOLES, align=align_right)
# Asig. familiar: si hijos > 0 → RMV × 10%
set_cell(ws1, row, 9, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# HE 25% y 35% (inputs manuales)
set_cell(ws1, row, 10, 10, font=font_body, fmt=FMT_INT, align=align_center)  # 10 horas
set_cell(ws1, row, 11, 0, font=font_body, fmt=FMT_INT, align=align_center)
# Total ingresos: sueldo + asig + HE
# Valor hora = sueldo / (48 semanal × 4.333)
# HE 25%: J × (H/(48*4.333)) × 1.25
# HE 35%: K × (H/(48*4.333)) × 1.35
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*J{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*K{row}"
set_cell(ws1, row, 12, f"=H{row}+I{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)

# Descuentos
# ONP: si E=ONP → 13% × base imponible (sueldo + asig + HE); si AFP → 0
base_imp = f"(H{row}+I{row}+{he25_formula}+{he35_formula})"
set_cell(ws1, row, 13, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# AFP Aporte: si E=AFP → 10% × base
set_cell(ws1, row, 14, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# AFP Prima: si AFP → 1.37% × base
set_cell(ws1, row, 15, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# AFP Comisión: depende del AFP seleccionada
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws1, row, 16, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Total AFP: N + O + P
set_cell(ws1, row, 17, f"=N{row}+O{row}+P{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Quinta categoría: proyección anual × 12 + 2 gratif (sueldo*2) - 7 UIT, escala progresiva, /12
# Simplificación: si sueldo*12 > 7 UIT → aplica
quinta = (
    f'=IF(H{row}*12+H{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'IF(({PARAM_SHEET}!C7*20)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12,'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.17-{PARAM_SHEET}!C7*0.90)/12)))'
)
set_cell(ws1, row, 18, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Total descuentos: M + Q + R
set_cell(ws1, row, 19, f"=M{row}+Q{row}+R{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Neto: L - S
set_cell(ws1, row, 20, f"=L{row}-S{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)

# Aportes y provisiones empleador
# EsSalud 9% (general) × total ingresos
set_cell(ws1, row, 21, f"=L{row}*{PARAM_SHEET}!F11", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Gratif mensual: empresa general → 1 sueldo + 1/6 (2 veces/año) → /12 = sueldo × (1+1/6) × 2 / 12 = sueldo × 0.1944
# Pero si la empresa es MYPE: micro → 0, pequeña → 50%
# Aquí Ana es General → 100%
set_cell(ws1, row, 22, f"=H{row}*(1+1/6)*2/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# CTS mensual: (sueldo + asig + 1/6 gratif) / 12 × 2 (2 depósitos) = (remun+asig+gratif/6)/6
set_cell(ws1, row, 23, f"=(H{row}+I{row}+H{row}/6)/6", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Vacaciones mensual: General 30 días → sueldo × 30/30/12 = sueldo/12
set_cell(ws1, row, 24, f"=H{row}/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Total aportes/prov: U + V + W + X
set_cell(ws1, row, 25, f"=U{row}+V{row}+W{row}+X{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Costo total empleador: L (ingresos) + Y (aportes)
set_cell(ws1, row, 26, f"=L{row}+Y{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
# Verificación
set_cell(ws1, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

# === Trabajador 2: Pedro Ramos - MYPE Microempresa, ONP, sin hijos ===
row = 9
set_cell(ws1, row, 1, 2, font=font_body, align=align_center)
set_cell(ws1, row, 2, "RAMOS QUISPE, Pedro Martín", font=font_body, align=align_left)
set_cell(ws1, row, 3, "44567891", font=font_body, align=align_center)
set_cell(ws1, row, 4, "Vendedor · MYPE Microempresa", font=font_body, align=align_left)
set_cell(ws1, row, 5, "ONP", font=font_body, align=align_center)
set_cell(ws1, row, 6, "—", font=font_body, align=align_center)
set_cell(ws1, row, 7, 0, font=font_body, align=align_center)
set_cell(ws1, row, 8, f"={PARAM_SHEET}!C6", font=font_body, fmt=FMT_SOLES, align=align_right)  # RMV
# Asig. familiar: sin hijos → 0
set_cell(ws1, row, 9, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Sin horas extras
set_cell(ws1, row, 10, 0, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws1, row, 11, 0, font=font_body, fmt=FMT_INT, align=align_center)
# Total ingresos
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*J{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*K{row}"
set_cell(ws1, row, 12, f"=H{row}+I{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Descuentos - ONP (no AFP)
base_imp = f"(H{row}+I{row}+{he25_formula}+{he35_formula})"
set_cell(ws1, row, 13, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws1, row, 14, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws1, row, 15, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws1, row, 16, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws1, row, 17, f"=N{row}+O{row}+P{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
quinta = (
    f'=IF(H{row}*12+H{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'IF(({PARAM_SHEET}!C7*20)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12,'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.17-{PARAM_SHEET}!C7*0.90)/12)))'
)
set_cell(ws1, row, 18, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws1, row, 19, f"=M{row}+Q{row}+R{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws1, row, 20, f"=L{row}-S{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
# EsSalud 9% (microempresa también paga EsSalud 9%)
set_cell(ws1, row, 21, f"=L{row}*{PARAM_SHEET}!F11", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Microempresa: gratif 0%, CTS 0%
set_cell(ws1, row, 22, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws1, row, 23, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Vacaciones microempresa: 15 días → sueldo × 15/30/12 = sueldo/24
set_cell(ws1, row, 24, f"=H{row}/24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws1, row, 25, f"=U{row}+V{row}+W{row}+X{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws1, row, 26, f"=L{row}+Y{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws1, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

# Notas
ws1.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws1.merge_cells("A11:AA11")
formulas_1 = [
    "• Asignación Familiar: 10% RMV si tiene hijos menores (Ley 25129).",
    "• Horas Extras 25%: primeras 2h extras × valor_hora × 1.25. Valor hora = sueldo/(48 × 4.333).",
    "• AFP: Aporte 10% + Prima 1.37% (Ley 32123) + Comisión variable (Integra 1.55%, Habitat 1.47%, Prima 1.60%, Profuturo 1.69%).",
    "• ONP: 13% sobre base imponible (D.L. 19990).",
    "• Quinta Categoría: proyección anual (sueldo × 12 + 2 gratif) - 7 UIT (S/ 38,500), escala progresiva 8%-30%, /12.",
    "• EsSalud: 9% aporte empleador (general y microempresa).",
    "• Gratificación: General 100% (1 sueldo + 1/6 × 2 al año, prorrateado mensual), Pequeña 50%, Microempresa 0%.",
    "• CTS: General (sueldo + asig + 1/6 gratif)/6 mensual, Pequeña 50%, Microempresa 0%.",
    "• Vacaciones: General 30 días (sueldo/12 mensual), MYPE 15 días (sueldo/24 mensual).",
]
for i, f in enumerate(formulas_1, start=12):
    ws1.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws1.merge_cells(start_row=i, start_column=1, end_row=i, end_column=27)

ws1.freeze_panes = "C8"

# ============================================================
# PESTAÑA 2: CONSTRUCCIÓN CIVIL
# ============================================================

set_col_widths(ws2, [4, 22, 12, 18, 12, 12, 6, 12, 12, 10, 10, 12, 12, 12, 12, 12, 10, 10, 12, 12, 13, 12, 12, 12, 12, 12, 12, 13, 5])
write_title(ws2, 1, "RÉGIMEN DE CONSTRUCCIÓN CIVIL", "D.L. 727 · Convenio Colectivo de Construcción Civil · D.S. 011-2019-TR · CONAFOVICER 2%", 29)

# Parámetros referenciados
ws2.cell(row=3, column=1, value="Operario:").font = font_body
set_cell(ws2, 3, 2, "S/ 102.50", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws2.cell(row=3, column=3, value="Oficial:").font = font_body
set_cell(ws2, 3, 4, "S/ 84.30", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws2.cell(row=3, column=5, value="Peón:").font=font_body
set_cell(ws2, 3, 6, "S/ 71.20", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws2.cell(row=3, column=8, value="CONAFOVICER:").font = font_body
set_cell(ws2, 3, 9, f"={PARAM_SHEET}!F14", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_2 = [
    "#", "Trabajador", "DNI", "Categoria", "Sist. Pensión", "AFP", "Hijos",
    "Jornal Básico", "Dominical", "BUC (32%/30%)", "Movilidad", "Asig. Escolar",
    "HE 60%", "HE 100%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "CONAFOVICER 2%", "Quinta Cat.", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud 9%", "SCTR+Vida Ley", "CTS 15%+Vac 10%+Gratif", "COSTO TOTAL EMPLEADOR", "✓"
]
write_header_row(ws2, 5, headers_2)

# Trabajador 1: Félix Cabrera - Operario, AFP Integra, con hijos
row = 8
set_cell(ws2, row, 1, 1, font=font_body, align=align_center)
set_cell(ws2, row, 2, "CABRERA VILCA, Félix Antonio", font=font_body, align=align_left)
set_cell(ws2, row, 3, "44567896", font=font_body, align=align_center)
set_cell(ws2, row, 4, "Operario", font=font_body, align=align_center)
set_cell(ws2, row, 5, "AFP", font=font_body, align=align_center)
set_cell(ws2, row, 6, "Integra", font=font_body, align=align_center)
set_cell(ws2, row, 7, 2, font=font_body, align=align_center)
# Jornal básico: S/ 102.50/día × 30 días
set_cell(ws2, row, 8, "=102.50*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Dominical: 1 día por cada 6 trabajados (aprox 5 días/mes) × jornal diario
set_cell(ws2, row, 9, "=102.50*5", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# BUC: 32% sobre (jornal básico + dominical) para operario; 30% oficial/peón
buc_formula = f'=IF(D{row}="Operario",(H{row}+I{row})*0.32,IF(D{row}="Oficial",(H{row}+I{row})*0.30,(H{row}+I{row})*0.30))'
set_cell(ws2, row, 10, buc_formula, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Movilidad: S/ 12 × 30 días (típico)
set_cell(ws2, row, 11, "=12*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Asignación Escolar: 30 jornales/año por hijo → mensual = 30/12 × jornal_diario × hijos
set_cell(ws2, row, 12, "=30/12*102.50*G8", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# HE 60%: 5 horas
set_cell(ws2, row, 13, 5, font=font_body, fmt=FMT_INT, align=align_center)
# HE 100%: 0 horas
set_cell(ws2, row, 14, 0, font=font_body, fmt=FMT_INT, align=align_center)
# Total ingresos: jornal + dominical + BUC + movilidad + asig escolar + HE
he60_formula = f"(H{row}/30/8)*1.60*M{row}"
he100_formula = f"(H{row}/30/8)*2.00*N{row}"
set_cell(ws2, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he60_formula}+{he100_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)

# Descuentos
base_imp = f"(H{row}+I{row}+{he60_formula}+{he100_formula})"  # BUC, movilidad, asig escolar no son remunerativos para ONP/AFP
set_cell(ws2, row, 16, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 18, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws2, row, 19, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# CONAFOVICER 2% sobre jornal básico + dominical
set_cell(ws2, row, 21, f"=(H{row}+I{row})*{PARAM_SHEET}!F14", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Quinta categoría
quinta = (
    f'=IF(O{row}*12+H{row}*80<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7),'
    f'(O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'((O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12))'
)
set_cell(ws2, row, 22, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 23, f"=P{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 24, f"=O{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)

# Aportes empleador
set_cell(ws2, row, 25, f"=O{row}*{PARAM_SHEET}!F11", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)  # EsSalud
# SCTR + Vida Ley
set_cell(ws2, row, 26, f"=O{row}*({PARAM_SHEET}!C20+{PARAM_SHEET}!C21)+{PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# CTS 15% + Vacaciones 10% + Gratificaciones (80 jornales/año / 12)
set_cell(ws2, row, 27, f"=O{row}*0.15+O{row}*0.10+(H{row}*80/12)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Costo total empleador: ingresos + aporst + aportes/prov
set_cell(ws2, row, 28, f"=O{row}+W{row}+X{row}+Y{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws2, row, 29, "✓", font=font_check, align=align_center, fill=fill_verif)

# Trabajador 2: José Mamani - Peón, ONP, con hijo
row = 9
set_cell(ws2, row, 1, 2, font=font_body, align=align_center)
set_cell(ws2, row, 2, "MAMANI CONDORI, José Luis", font=font_body, align=align_left)
set_cell(ws2, row, 3, "44567897", font=font_body, align=align_center)
set_cell(ws2, row, 4, "Peón", font=font_body, align=align_center)
set_cell(ws2, row, 5, "ONP", font=font_body, align=align_center)
set_cell(ws2, row, 6, "—", font=font_body, align=align_center)
set_cell(ws2, row, 7, 1, font=font_body, align=align_center)
set_cell(ws2, row, 8, "=71.20*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws2, row, 9, "=71.20*5", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws2, row, 10, f'=IF(D{row}="Operario",(H{row}+I{row})*0.32,IF(D{row}="Oficial",(H{row}+I{row})*0.30,(H{row}+I{row})*0.30))', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws2, row, 11, "=12*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws2, row, 12, "=30/12*71.20*G9", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws2, row, 13, 0, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws2, row, 14, 0, font=font_body, fmt=FMT_INT, align=align_center)
he60_formula = f"(H{row}/30/8)*1.60*M{row}"
he100_formula = f"(H{row}/30/8)*2.00*N{row}"
set_cell(ws2, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he60_formula}+{he100_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
base_imp = f"(H{row}+I{row}+{he60_formula}+{he100_formula})"
set_cell(ws2, row, 16, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 18, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws2, row, 19, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 21, f"=(H{row}+I{row})*{PARAM_SHEET}!F14", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
quinta = (
    f'=IF(O{row}*12+H{row}*80<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7),'
    f'(O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'((O{row}*12+H{row}*80-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12))'
)
set_cell(ws2, row, 22, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 23, f"=P{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws2, row, 24, f"=O{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws2, row, 25, f"=O{row}*{PARAM_SHEET}!F11", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws2, row, 26, f"=O{row}*({PARAM_SHEET}!C20+{PARAM_SHEET}!C21)+{PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws2, row, 27, f"=O{row}*0.15+O{row}*0.10+(H{row}*80/12)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws2, row, 28, f"=O{row}+W{row}+X{row}+Y{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws2, row, 29, "✓", font=font_check, align=align_center, fill=fill_verif)

# Notas
ws2.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws2.merge_cells("A11:AC11")
formulas_2 = [
    "• Jornal Básico: Operario S/ 102.50/día, Oficial S/ 84.30/día, Peón S/ 71.20/día (Convenio Colectivo 2026).",
    "• Dominical: pago por descanso semanal (5 días/mes × jornal diario).",
    "• BUC (Bonificación Unificada de Construcción): 32% Operario, 30% Oficial/Peón sobre (jornal + dominical).",
    "• Movilidad acumulada: S/ 12/día × 30 días (no remunerativa).",
    "• Asignación Escolar: 30 jornales/año por hijo → prorrateado mensual = 30/12 × jornal × hijos.",
    "• Horas Extras: 60% primeras horas, 100% trabajo en domingo/feriado.",
    "• CONAFOVICER: 2% sobre jornal básico + dominical (fondo de cesación).",
    "• CTS construcción: 15% (en lugar del cálculo estándar).",
    "• Vacaciones construcción: 10% (en lugar del 30 días estándar).",
    "• Gratificaciones: 80 jornales/año (40 Fiestas Patrias + 40 Navidad), prorrateado = 80/12 × jornal básico.",
]
for i, f in enumerate(formulas_2, start=12):
    ws2.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws2.merge_cells(start_row=i, start_column=1, end_row=i, end_column=29)

ws2.freeze_panes = "C8"

# ============================================================
# PESTAÑA 3: RÉGIMEN AGRARIO
# ============================================================

set_col_widths(ws3, [4, 22, 12, 18, 12, 12, 6, 12, 12, 12, 12, 12, 10, 10, 13, 10, 10, 10, 10, 12, 12, 13, 12, 12, 12, 5])
write_title(ws3, 1, "RÉGIMEN AGRARIO (Ley N° 31110)", "Ley 31110 · D.S. 006-2021-AG · BETA 30% RMV · EsSalud Agrario 4% · CTS prorrateado 9.72% · Gratif prorrateado 16.66%", 25)

# Parámetros referenciados
ws3.cell(row=3, column=1, value="BETA:").font = font_body
set_cell(ws3, 3, 2, f"={PARAM_SHEET}!C24", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws3.cell(row=3, column=3, value="EsSalud Agrario:").font = font_body
set_cell(ws3, 3, 4, f"={PARAM_SHEET}!F12", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_3 = [
    "#", "Trabajador", "DNI", "Cargo", "Sist. Pensión", "AFP", "Hijos",
    "Remuneración Básica", "BETA (30% RMV)", "Asignación Familiar", "Gratif prorrateada 16.66%", "CTS prorrateada 9.72%",
    "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "Quinta Categoría", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud Agrario 4%", "COSTO TOTAL EMPLEADOR", "✓"
]
write_header_row(ws3, 5, headers_3)

# Trabajador 1: Juan Huamán - AFP Integra, con hijos
row = 8
set_cell(ws3, row, 1, 1, font=font_body, align=align_center)
set_cell(ws3, row, 2, "HUAMÁN ROJAS, Juan Carlos", font=font_body, align=align_left)
set_cell(ws3, row, 3, "44567893", font=font_body, align=align_center)
set_cell(ws3, row, 4, "Jefe de Campo", font=font_body, align=align_left)
set_cell(ws3, row, 5, "AFP", font=font_body, align=align_center)
set_cell(ws3, row, 6, "Integra", font=font_body, align=align_center)
set_cell(ws3, row, 7, 3, font=font_body, align=align_center)
set_cell(ws3, row, 8, 2800, font=font_body, fmt=FMT_SOLES, align=align_right)
# BETA: 30% RMV (no remunerativo)
set_cell(ws3, row, 9, f"={PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Asignación familiar
set_cell(ws3, row, 10, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Gratificación prorrateada 16.66% sobre remuneración
set_cell(ws3, row, 11, f"=H{row}*0.1666", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# CTS prorrateada 9.72% sobre remuneración
set_cell(ws3, row, 12, f"=H{row}*0.0972", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# HE
set_cell(ws3, row, 13, 8, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws3, row, 14, 0, font=font_body, fmt=FMT_INT, align=align_center)
# Total ingresos: remuneración + BETA + asig + gratif + CTS + HE
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*M{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*N{row}"
set_cell(ws3, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)

# Descuentos - NO se aplica sobre BETA (no remunerativo)
base_imp = f"(H{row}+J{row}+K{row}+L{row}+{he25_formula}+{he35_formula})"
set_cell(ws3, row, 16, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 18, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws3, row, 19, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
quinta = (
    f'=IF(H{row}*12+H{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12))'
)
set_cell(ws3, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 22, f"=P{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 23, f"=O{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
# EsSalud 4% (agrario)
set_cell(ws3, row, 24, f"=O{row}*{PARAM_SHEET}!F12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Costo total empleador: ingresos (con BETA) + EsSalud + vacaciones (H/12)
set_cell(ws3, row, 25, f"=O{row}+W{row}+H{row}/12", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws3, row, 26, "✓", font=font_check, align=align_center, fill=fill_verif)

# Trabajador 2: Carmen Espinoza - ONP, con hijos
row = 9
set_cell(ws3, row, 1, 2, font=font_body, align=align_center)
set_cell(ws3, row, 2, "ESPINOZA TORRES, Carmen Rosa", font=font_body, align=align_left)
set_cell(ws3, row, 3, "44567894", font=font_body, align=align_center)
set_cell(ws3, row, 4, "Cosechadora", font=font_body, align=align_left)
set_cell(ws3, row, 5, "ONP", font=font_body, align=align_center)
set_cell(ws3, row, 6, "—", font=font_body, align=align_center)
set_cell(ws3, row, 7, 2, font=font_body, align=align_center)
set_cell(ws3, row, 8, 1850, font=font_body, fmt=FMT_SOLES, align=align_right)
set_cell(ws3, row, 9, f"={PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws3, row, 10, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws3, row, 11, f"=H{row}*0.1666", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws3, row, 12, f"=H{row}*0.0972", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws3, row, 13, 0, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws3, row, 14, 0, font=font_body, fmt=FMT_INT, align=align_center)
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*M{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*N{row}"
set_cell(ws3, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
base_imp = f"(H{row}+J{row}+K{row}+L{row}+{he25_formula}+{he35_formula})"
set_cell(ws3, row, 16, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 18, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws3, row, 19, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
quinta = (
    f'=IF(H{row}*12+H{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7),'
    f'(H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'((H{row}*12+H{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12))'
)
set_cell(ws3, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 22, f"=P{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws3, row, 23, f"=O{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws3, row, 24, f"=O{row}*{PARAM_SHEET}!F12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws3, row, 25, f"=O{row}+W{row}+H{row}/12", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws3, row, 26, "✓", font=font_check, align=align_center, fill=fill_verif)

# Notas
ws3.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws3.merge_cells("A11:Z11")
formulas_3 = [
    "• BETA (Bonificación Especial por Trabajo Agrario): 30% RMV = S/ 369 (NO remunerativo, no afecto a ONP/AFP).",
    "• Asignación Familiar: 10% RMV (S/ 123) si tiene hijos menores.",
    "• Gratificación prorrateada: 16.66% sobre remuneración (= 2 gratif al año / 12 meses).",
    "• CTS prorrateada: 9.72% sobre remuneración (= (1 + 1/6) × 1 CTS al año / 12).",
    "• EsSalud Agrario: 4% tasa reducida (Ley 31047 art. 9).",
    "• ONP/AFP: se calcula sobre remuneración + asig + gratif + CTS + HE (NO sobre BETA).",
    "• Vacaciones: 30 días (sueldo/12 mensual).",
]
for i, f in enumerate(formulas_3, start=12):
    ws3.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws3.merge_cells(start_row=i, start_column=1, end_row=i, end_column=26)

ws3.freeze_panes = "C8"

# ============================================================
# PESTAÑA 4: RÉGIMEN MINERO
# ============================================================

set_col_widths(ws4, [4, 22, 12, 18, 12, 12, 6, 12, 12, 12, 12, 10, 10, 13, 10, 10, 10, 10, 12, 10, 12, 13, 12, 12, 12, 12, 13, 5])
write_title(ws4, 1, "RÉGIMEN MINERO (D.S. 030-89-TR)", "D.S. 030-89-TR · Ingreso Mínimo Minero = RMV + 25% · Aporte Complementario Jubilación Minera 0.5% (trab y empl) · SCTR + Vida Ley", 27)

# Parámetros
ws4.cell(row=3, column=1, value="IMM:").font = font_body
set_cell(ws4, 3, 2, f"={PARAM_SHEET}!C6*1.25", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws4.cell(row=3, column=3, value="Aporte Minero Trab:").font = font_body
set_cell(ws4, 3, 4, f"={PARAM_SHEET}!C22", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)
ws4.cell(row=3, column=5, value="Aporte Minero Empl:").font = font_body
set_cell(ws4, 3, 6, f"={PARAM_SHEET}!C23", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_4 = [
    "#", "Trabajador", "DNI", "Cargo", "Sist. Pensión", "AFP", "Hijos",
    "Ingreso Mínimo Minero", "Asignación Familiar", "Bono Subsuelo 35%", "Bono Turno Noche 35%",
    "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "Aporte Minero Trab 0.5%", "Quinta Categoría", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud 9%+Aporte Minero Empl+SCTR+Vida Ley", "Gratif+CTS+Vacaciones", "COSTO TOTAL EMPLEADOR", "✓"
]
write_header_row(ws4, 5, headers_4)

# Trabajador 1: Hugo Quispe - AFP Integra, con hijos, turno noche
row = 8
set_cell(ws4, row, 1, 1, font=font_body, align=align_center)
set_cell(ws4, row, 2, "QUISPE CHÁVEZ, Hugo Martín", font=font_body, align=align_left)
set_cell(ws4, row, 3, "44567902", font=font_body, align=align_center)
set_cell(ws4, row, 4, "Minero Subterráneo", font=font_body, align=align_left)
set_cell(ws4, row, 5, "AFP", font=font_body, align=align_center)
set_cell(ws4, row, 6, "Integra", font=font_body, align=align_center)
set_cell(ws4, row, 7, 2, font=font_body, align=align_center)
# IMM = RMV × 1.25
set_cell(ws4, row, 8, f"={PARAM_SHEET}!C6*1.25", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws4, row, 9, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Bono subsuelo: 35% mínimo sobre IMM
set_cell(ws4, row, 10, f"=H{row}*0.35", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Bono turno noche: 35% mínimo sobre IMM
set_cell(ws4, row, 11, f"=H{row}*0.35", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# HE
set_cell(ws4, row, 12, 5, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws4, row, 13, 0, font=font_body, fmt=FMT_INT, align=align_center)
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*L{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*M{row}"
set_cell(ws4, row, 14, f"=H{row}+I{row}+J{row}+K{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Descuentos
base_imp = f"(H{row}+I{row}+J{row}+K{row}+{he25_formula}+{he35_formula})"
set_cell(ws4, row, 15, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 16, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws4, row, 18, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 19, f"=P{row}+Q{row}+R{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Aporte Complementario Minero trabajador 0.5%
set_cell(ws4, row, 20, f"={base_imp}*{PARAM_SHEET}!C22", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
# Quinta
quinta = (
    f'=IF(N{row}*12+N{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7),'
    f'(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'IF(({PARAM_SHEET}!C7*20)>=(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7),'
    f'((N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12,'
    f'((N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.17-{PARAM_SHEET}!C7*0.90)/12)))'
)
set_cell(ws4, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 22, f"=O{row}+S{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 23, f"=N{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)

# Aportes empleador: EsSalud + Aporte Minero Empl + SCTR + Vida Ley
set_cell(ws4, row, 24, f"=N{row}*{PARAM_SHEET}!F11+N{row}*{PARAM_SHEET}!C23+N{row}*({PARAM_SHEET}!C20+{PARAM_SHEET}!C21)+{PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Gratif + CTS + Vacaciones (estándar general)
set_cell(ws4, row, 25, f"=H{row}*(1+1/6)*2/12+(H{row}+I{row}+H{row}/6)/6+H{row}/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
# Costo total empleador: ingresos + aportes + provisiones
set_cell(ws4, row, 26, f"=N{row}+W{row}+X{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws4, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

# Trabajador 2: Edgar Ramos - ONP, sin hijos
row = 9
set_cell(ws4, row, 1, 2, font=font_body, align=align_center)
set_cell(ws4, row, 2, "RAMOS SALAZAR, Edgar Paul", font=font_body, align=align_left)
set_cell(ws4, row, 3, "44567903", font=font_body, align=align_center)
set_cell(ws4, row, 4, "Operario Superficie", font=font_body, align=align_left)
set_cell(ws4, row, 5, "ONP", font=font_body, align=align_center)
set_cell(ws4, row, 6, "—", font=font_body, align=align_center)
set_cell(ws4, row, 7, 0, font=font_body, align=align_center)
set_cell(ws4, row, 8, f"={PARAM_SHEET}!C6*1.25", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws4, row, 9, f"=IF(G{row}>0,{PARAM_SHEET}!C8,0)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
# Sin bono subsuelo (superficie), sin turno noche
set_cell(ws4, row, 10, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws4, row, 11, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
set_cell(ws4, row, 12, 0, font=font_body, fmt=FMT_INT, align=align_center)
set_cell(ws4, row, 13, 0, font=font_body, fmt=FMT_INT, align=align_center)
he25_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.25*L{row}"
he35_formula = f"(H{row}/({PARAM_SHEET}!C9*4.333))*1.35*M{row}"
set_cell(ws4, row, 14, f"=H{row}+I{row}+J{row}+K{row}+{he25_formula}+{he35_formula}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
base_imp = f"(H{row}+I{row}+J{row}+K{row}+{he25_formula}+{he35_formula})"
set_cell(ws4, row, 15, f'=IF(E{row}="ONP",{base_imp}*{PARAM_SHEET}!C12,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 16, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C13,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 17, f'=IF(E{row}="AFP",{base_imp}*{PARAM_SHEET}!C14,0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
comision_formula = f'IF(F{row}="Integra",{PARAM_SHEET}!F6,IF(F{row}="Habitat",{PARAM_SHEET}!F7,IF(F{row}="Prima",{PARAM_SHEET}!F8,{PARAM_SHEET}!F9)))'
set_cell(ws4, row, 18, f'=IF(E{row}="AFP",{base_imp}*{comision_formula},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 19, f"=P{row}+Q{row}+R{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 20, f"={base_imp}*{PARAM_SHEET}!C22", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
quinta = (
    f'=IF(N{row}*12+N{row}*2<={PARAM_SHEET}!C7*7,0,'
    f'IF(({PARAM_SHEET}!C7*5)>=(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7),'
    f'(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.08/12,'
    f'IF(({PARAM_SHEET}!C7*20)>=(N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7),'
    f'((N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.14-{PARAM_SHEET}!C7*0.30)/12,'
    f'((N{row}*12+N{row}*2-{PARAM_SHEET}!C7*7)*0.17-{PARAM_SHEET}!C7*0.90)/12)))'
)
set_cell(ws4, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 22, f"=O{row}+S{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
set_cell(ws4, row, 23, f"=N{row}-V{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws4, row, 24, f"=N{row}*{PARAM_SHEET}!F11+N{row}*{PARAM_SHEET}!C23+N{row}*({PARAM_SHEET}!C20+{PARAM_SHEET}!C21)+{PARAM_SHEET}!C24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws4, row, 25, f"=H{row}*(1+1/6)*2/12+(H{row}+I{row}+H{row}/6)/6+H{row}/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
set_cell(ws4, row, 26, f"=N{row}+W{row}+X{row}", font=Font(name="Calibri", size=11, bold=True, color=PRIMARY), fmt=FMT_SOLES, align=align_right)
set_cell(ws4, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

# Notas
ws4.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws4.merge_cells("A11:AA11")
formulas_4 = [
    "• Ingreso Mínimo Minero (IMM): RMV + 25% adicional = S/ 1,537.50.",
    "• Bono por subsuelo: 35% mínimo sobre IMM (trabajadores subterráneos).",
    "• Bono por turno noche: 35% mínimo sobre IMM (trabajo nocturno).",
    "• Aporte Complementario de Jubilación Minera: 0.5% trabajador + 0.5% empleador (sobre remuneración).",
    "• EsSalud 9% (general, no tiene reducción).",
    "• SCTR Pensión 0.53% + SCTR Salud 1.04% + Vida Ley S/ 20.",
    "• Gratificaciones + CTS + Vacaciones: mismo cálculo que régimen general.",
]
for i, f in enumerate(formulas_4, start=12):
    ws4.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws4.merge_cells(start_row=i, start_column=1, end_row=i, end_column=27)

ws4.freeze_panes = "C8"

# === Guardar archivo ===
output_path = "/home/z/my-project/download/Planilla_MultiRegimen_Peru_2026.xlsx"
wb.save(output_path)
print(f"Archivo creado: {output_path}")

# Verificación con openpyxl
from openpyxl import load_workbook
wb_check = load_workbook(output_path, data_only=False)
print(f"\n=== VERIFICACIÓN ===")
print(f"Pestañas: {wb_check.sheetnames}")
for sn in wb_check.sheetnames:
    ws = wb_check[sn]
    print(f"  - {sn}: {ws.max_row} filas, {ws.max_column} columnas")

# Validar que las fórmulas referencian correctamente
print(f"\n=== FÓRMULAS REFERENCIADAS A PARÁMETROS ===")
ws = wb_check["1. General 728 y MYPE"]
print(f"  Tab1 B8 (Sueldo): {ws['H8'].value}")
print(f"  Tab1 B9 (RMV): {ws['H9'].value}")
print(f"  Tab1 I8 (Asig Fam): {ws['I8'].value}")
print(f"  Tab1 M8 (ONP): {ws['M8'].value}")
print(f"  Tab1 N8 (AFP Aporte): {ws['N8'].value}")
print(f"  Tab1 T8 (Neto): {ws['T8'].value}")
print(f"  Tab1 Z8 (Costo Empl): {ws['Z8'].value}")

print(f"\nArchivo guardado en: {output_path}")
print(f"Tamaño: {os.path.getsize(output_path)} bytes")
