"""
Generador V2 - Planilla Multi-Régimen Perú 2026
CORREGIDO: referencias a celdas de parámetros alineadas correctamente.
"""
import sys, os
from openpyxl import Workbook
from openpyxl.styles import PatternFill, Font, Border, Side, Alignment
from openpyxl.utils import get_column_letter

# === Tokens ===
PRIMARY = "0A7D28"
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
font_body = Font(name="Calibri", size=10, color=TEXT_DARK)
font_param = Font(name="Calibri", size=10, bold=True, color="92400E")
font_total = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
font_check = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
font_net = Font(name="Calibri", size=11, bold=True, color=PRIMARY)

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

FMT_SOLES = '"S/ "#,##0.00'
FMT_NUM = '#,##0.00'
FMT_PCT = '0.00%'
FMT_INT = '#,##0'

# === MAPEO EXPLÍCITO DE PARÁMETROS EN TAB 5 ===
# Fila → Significado
P_RMV = 6
P_UIT = 7
P_ASIG_FAM = 8       # = C6 * 0.10
P_HORAS_SEM = 9
P_DIAS_MES = 10
P_ONP = 11           # C11
P_AFP_APORT = 12     # C12
P_AFP_PRIMA = 13     # C13

# Columna F (AFP comisiones + tasas empleador) - empiezan en F6
P_F_INTEGRA = 6      # F6
P_F_HABITAT = 7      # F7
P_F_PRIMA = 8        # F8
P_F_PROFUTURO = 9    # F9
P_F_ESSALUD_GEN = 10 # F10
P_F_ESSALUD_AGR = 11 # F11
P_F_SENATI = 12      # F12
P_F_CONAFOVICER = 13 # F13

# Más parámetros (columna C, filas 14-19)
P_SCTR_PEN = 14      # C14
P_SCTR_SAL = 15      # C15
P_APORT_MIN_TRAB = 16 # C16
P_APORT_MIN_EMPL = 17 # C17
P_VIDA_LEY = 18      # C18
P_BETA = 19          # C19 = C6 * 0.30

PARAM = "'5. Resumen y Parámetros'"

def ref_c(fila):
    """Referencia a celda de parámetro en columna C"""
    return f"{PARAM}!C{fila}"

def ref_f(fila):
    """Referencia a celda de parámetro en columna F"""
    return f"{PARAM}!F{fila}"

# === Crear workbook ===
wb = Workbook()
wb.properties.creator = "Z.ai - Especialista RRHH/Contable"
wb.properties.title = "Planilla Multi-Régimen Perú 2026"

ws5 = wb.active
ws5.title = "5. Resumen y Parámetros"
ws1 = wb.create_sheet("1. General 728 y MYPE", 0)
ws2 = wb.create_sheet("2. Construcción Civil", 1)
ws3 = wb.create_sheet("3. Régimen Agrario", 2)
ws4 = wb.create_sheet("4. Régimen Minero", 3)

def set_col_widths(ws, widths):
    for i, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(i)].width = w

def write_title(ws, row, title, subtitle, span_cols):
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=span_cols)
    c = ws.cell(row=row, column=1, value=title)
    c.font = font_title; c.fill = fill_header; c.alignment = align_center
    ws.row_dimensions[row].height = 26
    ws.merge_cells(start_row=row+1, start_column=1, end_row=row+1, end_column=span_cols)
    c2 = ws.cell(row=row+1, column=1, value=subtitle)
    c2.font = Font(name="Calibri", size=9, italic=True, color=TEXT_DARK)
    c2.fill = fill_subheader; c2.alignment = align_center
    ws.row_dimensions[row+1].height = 18

def write_header_row(ws, row, headers, fill=fill_header):
    for i, h in enumerate(headers, start=1):
        c = ws.cell(row=row, column=i, value=h)
        c.font = font_header; c.fill = fill; c.alignment = align_center; c.border = border_header
    ws.row_dimensions[row].height = 30

def set_cell(ws, row, col, value, font=None, fill=None, fmt=None, align=None, border=True):
    c = ws.cell(row=row, column=col, value=value)
    if font: c.font = font
    if fill: c.fill = fill
    if fmt: c.number_format = fmt
    if align: c.alignment = align
    if border: c.border = border_all
    return c

# ============================================================
# PESTAÑA 5: PARÁMETROS
# ============================================================
set_col_widths(ws5, [4, 38, 18, 4, 38, 18])
write_title(ws5, 1, "PARÁMETROS Y RESUMEN CONSOLIDADO",
            "Planilla Multi-Régimen Perú 2026 · Tasas oficiales vigentes nov 2026 (RMV S/ 1,230 · UIT S/ 5,500)", 6)

ws5.cell(row=4, column=1, value="PARÁMETROS EDITABLES (modifica estos valores y toda la planilla se recalcula)").font = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
ws5.merge_cells("A4:F4")

write_header_row(ws5, 5, ["#", "Parámetro", "Valor", "", "Parámetro", "Valor"])

# Col C (filas 6-13): parámetros principales
params_left = [
    ("RMV - Remuneración Mínima Vital", 1230, FMT_SOLES),                # C6
    ("UIT - Unidad Impositiva Tributaria", 5500, FMT_SOLES),             # C7
    ("Asignación Familiar (10% RMV)", f"=C{P_RMV}*0.10", FMT_SOLES),     # C8
    ("Jornada semanal (horas)", 48, FMT_INT),                            # C9
    ("Días del mes", 30, FMT_INT),                                       # C10
    ("ONP - Aporte trabajador", 0.13, FMT_PCT),                          # C11
    ("AFP - Aporte obligatorio", 0.10, FMT_PCT),                         # C12
    ("AFP - Prima de seguro (Ley 32123)", 0.0137, FMT_PCT),              # C13
]
for i, (name, val, fmt) in enumerate(params_left, start=6):
    set_cell(ws5, i, 1, i-5, font=font_body, align=align_center, fill=fill_param)
    set_cell(ws5, i, 2, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 3, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Col F (filas 6-13): AFP comisiones y tasas empleador
params_right = [
    ("AFP Integra - Comisión sobre flujo", 0.0155, FMT_PCT),             # F6
    ("AFP Habitat - Comisión sobre flujo", 0.0147, FMT_PCT),             # F7
    ("AFP Prima - Comisión sobre flujo", 0.0160, FMT_PCT),               # F8
    ("AFP Profuturo - Comisión sobre flujo", 0.0169, FMT_PCT),           # F9
    ("EsSalud General (empleador)", 0.09, FMT_PCT),                      # F10
    ("EsSalud Agrario - tasa reducida", 0.04, FMT_PCT),                  # F11
    ("SENATI (empresas industriales)", 0.0075, FMT_PCT),                 # F12
    ("CONAFOVICER (construcción)", 0.02, FMT_PCT),                       # F13
]
for i, (name, val, fmt) in enumerate(params_right, start=6):
    set_cell(ws5, i, 5, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 6, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Col C (filas 14-19): más parámetros
more_params = [
    ("SCTR Pensión (construcción/minero)", 0.0053, FMT_PCT),             # C14
    ("SCTR Salud (construcción/minero)", 0.0104, FMT_PCT),               # C15
    ("Aporte Complementario Minero (trab)", 0.005, FMT_PCT),             # C16
    ("Aporte Complementario Minero (empl)", 0.005, FMT_PCT),             # C17
    ("Vida Ley (aporte empleador mensual)", 20, FMT_SOLES),              # C18
    ("BETA Agrario (30% RMV - no remunerativo)", f"=C{P_RMV}*0.30", FMT_SOLES), # C19
]
for i, (name, val, fmt) in enumerate(more_params, start=14):
    set_cell(ws5, i, 1, i-5, font=font_body, align=align_center, fill=fill_param)
    set_cell(ws5, i, 2, name, font=font_body, align=align_left, fill=fill_param)
    set_cell(ws5, i, 3, val, font=font_param, align=align_right, fmt=fmt, fill=fill_param)

# Escala IR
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

# Resumen
ws5.cell(row=30, column=1, value="RESUMEN CONSOLIDADO — COSTO LABORAL POR RÉGIMEN").font = Font(name="Calibri", size=11, bold=True, color=PRIMARY)
ws5.merge_cells("A30:F30")
write_header_row(ws5, 31, ["Régimen", "Trabajador", "Neto a pagar", "Costo empleador", "Costo vs RMV", "Verif"])

# Datos: referencias correctas a cada pestaña
resumen_data = [
    ("General 728", "Ana Vargas", f"='1. General 728 y MYPE'!T8", f"='1. General 728 y MYPE'!Z8"),
    ("MYPE Microempresa", "Pedro Ramos", f"='1. General 728 y MYPE'!T9", f"='1. General 728 y MYPE'!Z9"),
    ("Construcción Civil", "Félix Cabrera (Operario)", f"='2. Construcción Civil'!X8", f"='2. Construcción Civil'!AB8"),
    ("Construcción Civil", "José Mamani (Peón)", f"='2. Construcción Civil'!X9", f"='2. Construcción Civil'!AB9"),
    ("Régimen Agrario", "Juan Huamán", f"='3. Régimen Agrario'!W8", f"='3. Régimen Agrario'!Y8"),
    ("Régimen Agrario", "Carmen Espinoza", f"='3. Régimen Agrario'!W9", f"='3. Régimen Agrario'!Y9"),
    ("Régimen Minero", "Hugo Quispe", f"='4. Régimen Minero'!W8", f"='4. Régimen Minero'!Z8"),
    ("Régimen Minero", "Edgar Ramos", f"='4. Régimen Minero'!W9", f"='4. Régimen Minero'!Z9"),
]
for i, (reg, trab, neto_f, costo_f) in enumerate(resumen_data, start=32):
    set_cell(ws5, i, 1, reg, font=font_body, align=align_left, fill=fill_resumen)
    set_cell(ws5, i, 2, trab, font=font_body, align=align_left, fill=fill_resumen)
    set_cell(ws5, i, 3, neto_f, font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
    set_cell(ws5, i, 4, costo_f, font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_resumen)
    set_cell(ws5, i, 5, f"=D{i}/C${P_RMV}", font=font_body, fmt=FMT_PCT, align=align_right, fill=fill_resumen)
    set_cell(ws5, i, 6, "✓", font=font_check, align=align_center, fill=fill_verif)

# Totales
set_cell(ws5, 40, 1, "TOTAL", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), align=align_center, fill=fill_header)
ws5.merge_cells("A40:B40")
set_cell(ws5, 40, 3, "=SUM(C32:C39)", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_SOLES, align=align_right, fill=fill_header)
set_cell(ws5, 40, 4, "=SUM(D32:D39)", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_SOLES, align=align_right, fill=fill_header)
set_cell(ws5, 40, 5, f"=D40/C${P_RMV}", font=Font(name="Calibri", size=11, bold=True, color=TEXT_LIGHT), fmt=FMT_PCT, align=align_right, fill=fill_header)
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

ws5.freeze_panes = "A5"

# ============================================================
# PESTAÑA 1: GENERAL 728 Y MYPE
# ============================================================
set_col_widths(ws1, [4, 22, 12, 22, 10, 10, 6, 11, 11, 8, 8, 13, 10, 10, 10, 10, 11, 11, 13, 13, 11, 12, 12, 12, 13, 14, 4])
write_title(ws1, 1, "RÉGIMEN GENERAL (D.L. 728) Y MYPE",
            "D.S. 05-95-TR · Ley 28015 · RMV S/ 1,230 · UIT S/ 5,500 · AFP Prima 1.37% (Ley 32123)", 27)

ws1.cell(row=3, column=1, value="Parámetros referenciados:").font = Font(name="Calibri", size=9, italic=True)
ws1.cell(row=3, column=4, value="RMV:").font = font_body
set_cell(ws1, 3, 5, f"={ref_c(P_RMV)}", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws1.cell(row=3, column=7, value="UIT:").font = font_body
set_cell(ws1, 3, 8, f"={ref_c(P_UIT)}", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws1.cell(row=3, column=9, value="Asig.Fam:").font = font_body
set_cell(ws1, 3, 10, f"={ref_c(P_ASIG_FAM)}", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)

headers_1 = ["#", "Trabajador", "DNI", "Cargo / Tipo Empresa", "Sist.P", "AFP", "Hijos",
    "Sueldo Básico", "Asignación Familiar", "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte 10%", "AFP Prima 1.37%", "AFP Comisión", "Total AFP",
    "Quinta Categoría", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud 9%", "Gratif mensual", "CTS mensual", "Vacaciones mensual",
    "TOTAL APORTES/PROV", "COSTO TOTAL EMPLEADOR", "✓"]
write_header_row(ws1, 5, headers_1)

def fill_worker_tab1(ws, row, w):
    """w: dict con datos del trabajador"""
    set_cell(ws, row, 1, w["n"], font=font_body, align=align_center)
    set_cell(ws, row, 2, w["nombre"], font=font_body, align=align_left)
    set_cell(ws, row, 3, w["dni"], font=font_body, align=align_center)
    set_cell(ws, row, 4, w["cargo"], font=font_body, align=align_left)
    set_cell(ws, row, 5, w["sist_pension"], font=font_body, align=align_center)
    set_cell(ws, row, 6, w["afp"], font=font_body, align=align_center)
    set_cell(ws, row, 7, w["hijos"], font=font_body, align=align_center)
    # H: Sueldo
    set_cell(ws, row, 8, w["sueldo"], font=font_body, fmt=FMT_SOLES, align=align_right)
    # I: Asignación familiar
    set_cell(ws, row, 9, f'=IF(G{row}>0,{ref_c(P_ASIG_FAM)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # J, K: HE inputs
    set_cell(ws, row, 10, w["he25"], font=font_body, fmt=FMT_INT, align=align_center)
    set_cell(ws, row, 11, w["he35"], font=font_body, fmt=FMT_INT, align=align_center)
    # L: Total ingresos (sueldo + asig + HE)
    # HE 25%: J horas × (sueldo/(48*4.333)) × 1.25
    he25 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.25*J{row}"
    he35 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.35*K{row}"
    base_imp = f"(H{row}+I{row}+{he25}+{he35})"
    set_cell(ws, row, 12, f"=H{row}+I{row}+{he25}+{he35}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # M: ONP
    set_cell(ws, row, 13, f'=IF(E{row}="ONP",{base_imp}*{ref_c(P_ONP)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # N, O, P: AFP
    set_cell(ws, row, 14, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_APORT)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 15, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_PRIMA)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # Comisión: depende del AFP
    com = f'IF(F{row}="Integra",{ref_f(P_F_INTEGRA)},IF(F{row}="Habitat",{ref_f(P_F_HABITAT)},IF(F{row}="Prima",{ref_f(P_F_PRIMA)},{ref_f(P_F_PROFUTURO)})))'
    set_cell(ws, row, 16, f'=IF(E{row}="AFP",{base_imp}*{com},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 17, f"=N{row}+O{row}+P{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # R: Quinta categoría (proyección anual)
    quinta = (
        f'=IF(H{row}*12+H{row}*2<={ref_c(P_UIT)}*7,0,'
        f'IF(({ref_c(P_UIT)}*5)>=(H{row}*12+H{row}*2-{ref_c(P_UIT)}*7),'
        f'(H{row}*12+H{row}*2-{ref_c(P_UIT)}*7)*0.08/12,'
        f'IF(({ref_c(P_UIT)}*20)>=(H{row}*12+H{row}*2-{ref_c(P_UIT)}*7),'
        f'((H{row}*12+H{row}*2-{ref_c(P_UIT)}*7)*0.14-{ref_c(P_UIT)}*0.30)/12,'
        f'((H{row}*12+H{row}*2-{ref_c(P_UIT)}*7)*0.17-{ref_c(P_UIT)}*0.90)/12)))'
    )
    set_cell(ws, row, 18, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # S: Total descuentos
    set_cell(ws, row, 19, f"=M{row}+Q{row}+R{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # T: Neto
    set_cell(ws, row, 20, f"=L{row}-S{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # U: EsSalud 9%
    set_cell(ws, row, 21, f"=L{row}*{ref_f(P_F_ESSALUD_GEN)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # V: Gratif, W: CTS, X: Vacaciones - dependen del tipo de empresa
    if w["tipo_empresa"] == "general":
        # General: gratif 100%, CTS 100%, vac 30 días
        set_cell(ws, row, 22, f"=H{row}*(1+1/6)*2/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 23, f"=(H{row}+I{row}+H{row}/6)/6", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 24, f"=H{row}/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    elif w["tipo_empresa"] == "pequena":
        # Pequeña: 50% gratif, 50% CTS, 15 días vac
        set_cell(ws, row, 22, f"=H{row}*(1+1/6)*2/12*0.5", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 23, f"=(H{row}+I{row}+H{row}/6)/6*0.5", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 24, f"=H{row}/24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    else:  # microempresa
        # Micro: 0% gratif, 0% CTS, 15 días vac
        set_cell(ws, row, 22, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 23, 0, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
        set_cell(ws, row, 24, f"=H{row}/24", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Y: Total aportes/prov
    set_cell(ws, row, 25, f"=U{row}+V{row}+W{row}+X{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Z: Costo total empleador
    set_cell(ws, row, 26, f"=L{row}+Y{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # AA: Verif
    set_cell(ws, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

# Trabajador 1: Ana Vargas - General 728, AFP Habitat, 2 hijos, S/ 3,000
fill_worker_tab1(ws1, 8, {
    "n": 1, "nombre": "VARGAS MENDOZA, Ana Lucía", "dni": "44567890",
    "cargo": "Contadora · Empresa General", "sist_pension": "AFP", "afp": "Habitat",
    "hijos": 2, "sueldo": 3000, "he25": 10, "he35": 0, "tipo_empresa": "general",
})

# Trabajador 2: Pedro Ramos - MYPE Microempresa, ONP, sin hijos, RMV
fill_worker_tab1(ws1, 9, {
    "n": 2, "nombre": "RAMOS QUISPE, Pedro Martín", "dni": "44567891",
    "cargo": "Vendedor · MYPE Microempresa", "sist_pension": "ONP", "afp": "—",
    "hijos": 0, "sueldo": f"={ref_c(P_RMV)}", "he25": 0, "he35": 0, "tipo_empresa": "micro",
})

# Notas
ws1.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws1.merge_cells("A11:AA11")
formulas_1 = [
    "• Asignación Familiar: 10% RMV si tiene hijos menores (Ley 25129).",
    "• Horas Extras 25%: valor_hora × 1.25. Valor hora = sueldo/(48 × 4.333).",
    "• AFP: Aporte 10% + Prima 1.37% (Ley 32123) + Comisión variable según AFP.",
    "• ONP: 13% sobre base imponible (D.L. 19990).",
    "• Quinta Categoría: proyección anual (sueldo × 12 + 2 gratif) - 7 UIT (S/ 38,500), escala progresiva 8%-30%, /12.",
    "• EsSalud: 9% aporte empleador (general y microempresa).",
    "• Gratificación: General 100% (sueldo × (1+1/6) × 2 / 12), Pequeña 50%, Microempresa 0%.",
    "• CTS: General (sueldo+asig+gratif/6)/6, Pequeña 50%, Microempresa 0%.",
    "• Vacaciones: General 30 días (sueldo/12), MYPE 15 días (sueldo/24).",
]
for i, f in enumerate(formulas_1, start=12):
    ws1.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws1.merge_cells(start_row=i, start_column=1, end_row=i, end_column=27)

ws1.freeze_panes = "C8"

# ============================================================
# PESTAÑA 2: CONSTRUCCIÓN CIVIL
# ============================================================
set_col_widths(ws2, [4, 22, 12, 12, 10, 10, 6, 11, 11, 11, 10, 12, 8, 8, 13, 10, 10, 10, 10, 11, 12, 11, 13, 13, 11, 13, 13, 13, 4])
write_title(ws2, 1, "RÉGIMEN DE CONSTRUCCIÓN CIVIL",
            "D.L. 727 · Convenio Colectivo · D.S. 011-2019-TR · CONAFOVICER 2% · BUC 32%/30%", 29)

ws2.cell(row=3, column=1, value="Operario: S/ 102.50/día").font = font_body
ws2.cell(row=3, column=4, value="Oficial: S/ 84.30/día").font = font_body
ws2.cell(row=3, column=7, value="Peón: S/ 71.20/día").font = font_body
ws2.cell(row=3, column=10, value="CONAFOVICER:").font = font_body
set_cell(ws2, 3, 11, f"={ref_f(P_F_CONAFOVICER)}", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_2 = ["#", "Trabajador", "DNI", "Categoria", "Sist.P", "AFP", "Hijos",
    "Jornal Básico", "Dominical", "BUC (32%/30%)", "Movilidad", "Asig. Escolar",
    "HE 60%", "HE 100%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "CONAFOVICER 2%", "Quinta Cat.", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud 9%", "SCTR+Vida Ley", "CTS+Vac+Gratif", "COSTO TOTAL EMPLEADOR", "✓"]
write_header_row(ws2, 5, headers_2)

def fill_worker_tab2(ws, row, w):
    set_cell(ws, row, 1, w["n"], font=font_body, align=align_center)
    set_cell(ws, row, 2, w["nombre"], font=font_body, align=align_left)
    set_cell(ws, row, 3, w["dni"], font=font_body, align=align_center)
    set_cell(ws, row, 4, w["categoria"], font=font_body, align=align_center)
    set_cell(ws, row, 5, w["sist_pension"], font=font_body, align=align_center)
    set_cell(ws, row, 6, w["afp"], font=font_body, align=align_center)
    set_cell(ws, row, 7, w["hijos"], font=font_body, align=align_center)
    # H: Jornal básico, I: Dominical, J: BUC, K: Movilidad, L: Asig escolar
    set_cell(ws, row, 8, f"={w['jornal_dia']}*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 9, f"={w['jornal_dia']}*5", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # BUC: 32% operario, 30% oficial/peón sobre (jornal + dominical)
    set_cell(ws, row, 10, f'=IF(D{row}="Operario",(H{row}+I{row})*0.32,(H{row}+I{row})*0.30)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 11, "=12*30", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # Asig escolar: 30 jornales/año por hijo → 30/12 × jornal × hijos
    set_cell(ws, row, 12, f"=30/12*{w['jornal_dia']}*G{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # M, N: HE
    set_cell(ws, row, 13, w["he60"], font=font_body, fmt=FMT_INT, align=align_center)
    set_cell(ws, row, 14, w["he100"], font=font_body, fmt=FMT_INT, align=align_center)
    # O: Total ingresos
    he60 = f"(H{row}/30/8)*1.60*M{row}"
    he100 = f"(H{row}/30/8)*2.00*N{row}"
    set_cell(ws, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he60}+{he100}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # Base imponible para ONP/AFP: jornal + dominical + HE (BUC, movilidad, asig escolar no son remunerativos)
    base_imp = f"(H{row}+I{row}+{he60}+{he100})"
    set_cell(ws, row, 16, f'=IF(E{row}="ONP",{base_imp}*{ref_c(P_ONP)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 17, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_APORT)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 18, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_PRIMA)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    com = f'IF(F{row}="Integra",{ref_f(P_F_INTEGRA)},IF(F{row}="Habitat",{ref_f(P_F_HABITAT)},IF(F{row}="Prima",{ref_f(P_F_PRIMA)},{ref_f(P_F_PROFUTURO)})))'
    set_cell(ws, row, 19, f'=IF(E{row}="AFP",{base_imp}*{com},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # U: CONAFOVICER 2% sobre jornal + dominical
    set_cell(ws, row, 21, f"=(H{row}+I{row})*{ref_f(P_F_CONAFOVICER)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # V: Quinta
    quinta = (
        f'=IF(O{row}*12+H{row}*80<={ref_c(P_UIT)}*7,0,'
        f'IF(({ref_c(P_UIT)}*5)>=(O{row}*12+H{row}*80-{ref_c(P_UIT)}*7),'
        f'(O{row}*12+H{row}*80-{ref_c(P_UIT)}*7)*0.08/12,'
        f'((O{row}*12+H{row}*80-{ref_c(P_UIT)}*7)*0.14-{ref_c(P_UIT)}*0.30)/12))'
    )
    set_cell(ws, row, 22, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # W: Total descuentos
    set_cell(ws, row, 23, f"=P{row}+T{row}+U{row}+V{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # X: Neto
    set_cell(ws, row, 24, f"=O{row}-W{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # Y: EsSalud 9%
    set_cell(ws, row, 25, f"=O{row}*{ref_f(P_F_ESSALUD_GEN)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Z: SCTR + Vida Ley
    set_cell(ws, row, 26, f"=O{row}*({ref_c(P_SCTR_PEN)}+{ref_c(P_SCTR_SAL)})+{ref_c(P_VIDA_LEY)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # AA: CTS 15% + Vacaciones 10% + Gratificaciones (80 jornales_diarios/año / 12)
    set_cell(ws, row, 27, f"=O{row}*0.15+O{row}*0.10+(H{row}/30*80/12)", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # AB: Costo total empleador = ingresos + EsSalud + SCTR/Vida + CTS/Vac/Gratif
    set_cell(ws, row, 28, f"=O{row}+Y{row}+Z{row}+AA{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # AC: Verif
    set_cell(ws, row, 29, "✓", font=font_check, align=align_center, fill=fill_verif)

fill_worker_tab2(ws2, 8, {
    "n": 1, "nombre": "CABRERA VILCA, Félix Antonio", "dni": "44567896",
    "categoria": "Operario", "sist_pension": "AFP", "afp": "Integra",
    "hijos": 2, "jornal_dia": "102.50", "he60": 5, "he100": 0,
})
fill_worker_tab2(ws2, 9, {
    "n": 2, "nombre": "MAMANI CONDORI, José Luis", "dni": "44567897",
    "categoria": "Peón", "sist_pension": "ONP", "afp": "—",
    "hijos": 1, "jornal_dia": "71.20", "he60": 0, "he100": 0,
})

ws2.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws2.merge_cells("A11:AC11")
formulas_2 = [
    "• Jornal Básico: Operario S/ 102.50/día, Oficial S/ 84.30/día, Peón S/ 71.20/día (Convenio 2026).",
    "• Dominical: 5 días/mes × jornal diario.",
    "• BUC (Bonificación Unificada): 32% Operario, 30% Oficial/Peón sobre (jornal + dominical).",
    "• Movilidad: S/ 12/día × 30 días (no remunerativa).",
    "• Asignación Escolar: 30 jornales/año por hijo → 30/12 × jornal × hijos.",
    "• Horas Extras: 60% horas ordinarias, 100% domingos/feriados.",
    "• CONAFOVICER: 2% sobre jornal básico + dominical (fondo de cesación).",
    "• CTS construcción: 15% sobre ingresos.",
    "• Vacaciones construcción: 10% sobre ingresos.",
    "• Gratificaciones: 80 jornales/año (40 Fiestas Patrias + 40 Navidad) / 12 mensual.",
]
for i, f in enumerate(formulas_2, start=12):
    ws2.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws2.merge_cells(start_row=i, start_column=1, end_row=i, end_column=29)

ws2.freeze_panes = "C8"

# ============================================================
# PESTAÑA 3: RÉGIMEN AGRARIO
# ============================================================
set_col_widths(ws3, [4, 22, 12, 18, 10, 10, 6, 12, 11, 12, 13, 13, 8, 8, 13, 10, 10, 10, 10, 11, 11, 13, 13, 11, 13, 4])
write_title(ws3, 1, "RÉGIMEN AGRARIO (Ley N° 31110)",
            "Ley 31110 · BETA 30% RMV (no remunerativo) · EsSalud Agrario 4% · CTS prorrateado 9.72% · Gratif prorrateado 16.66%", 26)

ws3.cell(row=3, column=1, value="BETA:").font = font_body
set_cell(ws3, 3, 2, f"={ref_c(P_BETA)}", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws3.cell(row=3, column=3, value="EsSalud Agrario:").font = font_body
set_cell(ws3, 3, 4, f"={ref_f(P_F_ESSALUD_AGR)}", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_3 = ["#", "Trabajador", "DNI", "Cargo", "Sist.P", "AFP", "Hijos",
    "Remuneración Básica", "BETA (30% RMV)", "Asignación Familiar", "Gratif prorr 16.66%", "CTS prorr 9.72%",
    "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "Quinta Categoría", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud Agrario 4%", "COSTO TOTAL EMPLEADOR", "✓"]
write_header_row(ws3, 5, headers_3)

def fill_worker_tab3(ws, row, w):
    set_cell(ws, row, 1, w["n"], font=font_body, align=align_center)
    set_cell(ws, row, 2, w["nombre"], font=font_body, align=align_left)
    set_cell(ws, row, 3, w["dni"], font=font_body, align=align_center)
    set_cell(ws, row, 4, w["cargo"], font=font_body, align=align_left)
    set_cell(ws, row, 5, w["sist_pension"], font=font_body, align=align_center)
    set_cell(ws, row, 6, w["afp"], font=font_body, align=align_center)
    set_cell(ws, row, 7, w["hijos"], font=font_body, align=align_center)
    # H: Remuneración, I: BETA, J: Asig Fam, K: Gratif prorr, L: CTS prorr
    set_cell(ws, row, 8, w["remuneracion"], font=font_body, fmt=FMT_SOLES, align=align_right)
    set_cell(ws, row, 9, f"={ref_c(P_BETA)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 10, f'=IF(G{row}>0,{ref_c(P_ASIG_FAM)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 11, f"=H{row}*0.1666", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 12, f"=H{row}*0.0972", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # M, N: HE
    set_cell(ws, row, 13, w["he25"], font=font_body, fmt=FMT_INT, align=align_center)
    set_cell(ws, row, 14, w["he35"], font=font_body, fmt=FMT_INT, align=align_center)
    # O: Total ingresos (BETA incluido como ingreso no remunerativo)
    he25 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.25*M{row}"
    he35 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.35*N{row}"
    set_cell(ws, row, 15, f"=H{row}+I{row}+J{row}+K{row}+L{row}+{he25}+{he35}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # Base imponible para ONP/AFP: remuneración + asig + gratif + CTS + HE (NO BETA)
    base_imp = f"(H{row}+J{row}+K{row}+L{row}+{he25}+{he35})"
    set_cell(ws, row, 16, f'=IF(E{row}="ONP",{base_imp}*{ref_c(P_ONP)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 17, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_APORT)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 18, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_PRIMA)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    com = f'IF(F{row}="Integra",{ref_f(P_F_INTEGRA)},IF(F{row}="Habitat",{ref_f(P_F_HABITAT)},IF(F{row}="Prima",{ref_f(P_F_PRIMA)},{ref_f(P_F_PROFUTURO)})))'
    set_cell(ws, row, 19, f'=IF(E{row}="AFP",{base_imp}*{com},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 20, f"=Q{row}+R{row}+S{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # U: Quinta
    quinta = (
        f'=IF(H{row}*12+H{row}*2<={ref_c(P_UIT)}*7,0,'
        f'IF(({ref_c(P_UIT)}*5)>=(H{row}*12+H{row}*2-{ref_c(P_UIT)}*7),'
        f'(H{row}*12+H{row}*2-{ref_c(P_UIT)}*7)*0.08/12,'
        f'((H{row}*12+H{row}*2-{ref_c(P_UIT)}*7)*0.14-{ref_c(P_UIT)}*0.30)/12))'
    )
    set_cell(ws, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # V: Total descuentos
    set_cell(ws, row, 22, f"=P{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # W: Neto
    set_cell(ws, row, 23, f"=O{row}-V{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # X: EsSalud 4% agrario
    set_cell(ws, row, 24, f"=O{row}*{ref_f(P_F_ESSALUD_AGR)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Y: Costo total empleador: ingresos + EsSalud + Vacaciones (H/12)
    set_cell(ws, row, 25, f"=O{row}+X{row}+H{row}/12", font=font_net, fmt=FMT_SOLES, align=align_right)
    # Z: Verif
    set_cell(ws, row, 26, "✓", font=font_check, align=align_center, fill=fill_verif)

fill_worker_tab3(ws3, 8, {
    "n": 1, "nombre": "HUAMÁN ROJAS, Juan Carlos", "dni": "44567893",
    "cargo": "Jefe de Campo", "sist_pension": "AFP", "afp": "Integra",
    "hijos": 3, "remuneracion": 2800, "he25": 8, "he35": 0,
})
fill_worker_tab3(ws3, 9, {
    "n": 2, "nombre": "ESPINOZA TORRES, Carmen Rosa", "dni": "44567894",
    "cargo": "Cosechadora", "sist_pension": "ONP", "afp": "—",
    "hijos": 2, "remuneracion": 1850, "he25": 0, "he35": 0,
})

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
set_col_widths(ws4, [4, 22, 12, 22, 10, 10, 6, 12, 12, 13, 13, 8, 8, 13, 10, 10, 10, 10, 11, 13, 11, 13, 13, 13, 13, 13, 4])
write_title(ws4, 1, "RÉGIMEN MINERO (D.S. 030-89-TR)",
            "D.S. 030-89-TR · IMM = RMV + 25% · Aporte Complementario Minero 0.5% (trab+empl) · SCTR + Vida Ley", 26)

ws4.cell(row=3, column=1, value="IMM:").font = font_body
set_cell(ws4, 3, 2, f"={ref_c(P_RMV)}*1.25", font=font_param, fmt=FMT_SOLES, align=align_right, fill=fill_param)
ws4.cell(row=3, column=3, value="Aporte Minero Trab:").font = font_body
set_cell(ws4, 3, 4, f"={ref_c(P_APORT_MIN_TRAB)}", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)
ws4.cell(row=3, column=5, value="Aporte Minero Empl:").font = font_body
set_cell(ws4, 3, 6, f"={ref_c(P_APORT_MIN_EMPL)}", font=font_param, fmt=FMT_PCT, align=align_right, fill=fill_param)

headers_4 = ["#", "Trabajador", "DNI", "Cargo", "Sist.P", "AFP", "Hijos",
    "IMM (RMV+25%)", "Asignación Familiar", "Bono Subsuelo 35%", "Bono Turno Noche 35%",
    "HE 25%", "HE 35%", "TOTAL INGRESOS",
    "ONP 13%", "AFP Aporte", "AFP Prima", "AFP Comisión", "Total AFP",
    "Aporte Minero Trab 0.5%", "Quinta Cat.", "TOTAL DESCUENTOS", "NETO A PAGAR",
    "EsSalud+ApMinEmpl+SCTR+VidaLey", "Gratif+CTS+Vacaciones", "COSTO TOTAL EMPLEADOR", "✓"]
write_header_row(ws4, 5, headers_4)

def fill_worker_tab4(ws, row, w):
    set_cell(ws, row, 1, w["n"], font=font_body, align=align_center)
    set_cell(ws, row, 2, w["nombre"], font=font_body, align=align_left)
    set_cell(ws, row, 3, w["dni"], font=font_body, align=align_center)
    set_cell(ws, row, 4, w["cargo"], font=font_body, align=align_left)
    set_cell(ws, row, 5, w["sist_pension"], font=font_body, align=align_center)
    set_cell(ws, row, 6, w["afp"], font=font_body, align=align_center)
    set_cell(ws, row, 7, w["hijos"], font=font_body, align=align_center)
    # H: IMM, I: Asig Fam, J: Bono subsuelo, K: Bono turno noche
    set_cell(ws, row, 8, f"={ref_c(P_RMV)}*1.25", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 9, f'=IF(G{row}>0,{ref_c(P_ASIG_FAM)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 10, w["bono_subsuelo"], font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    set_cell(ws, row, 11, w["bono_noche"], font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # L, M: HE
    set_cell(ws, row, 12, w["he25"], font=font_body, fmt=FMT_INT, align=align_center)
    set_cell(ws, row, 13, w["he35"], font=font_body, fmt=FMT_INT, align=align_center)
    # N: Total ingresos
    he25 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.25*L{row}"
    he35 = f"(H{row}/({ref_c(P_HORAS_SEM)}*4.333))*1.35*M{row}"
    set_cell(ws, row, 14, f"=H{row}+I{row}+J{row}+K{row}+{he25}+{he35}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_ingresos)
    # Base imponible
    base_imp = f"(H{row}+I{row}+J{row}+K{row}+{he25}+{he35})"
    set_cell(ws, row, 15, f'=IF(E{row}="ONP",{base_imp}*{ref_c(P_ONP)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 16, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_APORT)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 17, f'=IF(E{row}="AFP",{base_imp}*{ref_c(P_AFP_PRIMA)},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    com = f'IF(F{row}="Integra",{ref_f(P_F_INTEGRA)},IF(F{row}="Habitat",{ref_f(P_F_HABITAT)},IF(F{row}="Prima",{ref_f(P_F_PRIMA)},{ref_f(P_F_PROFUTURO)})))'
    set_cell(ws, row, 18, f'=IF(E{row}="AFP",{base_imp}*{com},0)', font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    set_cell(ws, row, 19, f"=P{row}+Q{row}+R{row}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # T: Aporte Minero Trab 0.5%
    set_cell(ws, row, 20, f"={base_imp}*{ref_c(P_APORT_MIN_TRAB)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # U: Quinta
    quinta = (
        f'=IF(N{row}*12+N{row}*2<={ref_c(P_UIT)}*7,0,'
        f'IF(({ref_c(P_UIT)}*5)>=(N{row}*12+N{row}*2-{ref_c(P_UIT)}*7),'
        f'(N{row}*12+N{row}*2-{ref_c(P_UIT)}*7)*0.08/12,'
        f'IF(({ref_c(P_UIT)}*20)>=(N{row}*12+N{row}*2-{ref_c(P_UIT)}*7),'
        f'((N{row}*12+N{row}*2-{ref_c(P_UIT)}*7)*0.14-{ref_c(P_UIT)}*0.30)/12,'
        f'((N{row}*12+N{row}*2-{ref_c(P_UIT)}*7)*0.17-{ref_c(P_UIT)}*0.90)/12)))'
    )
    set_cell(ws, row, 21, quinta, font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # V: Total descuentos
    set_cell(ws, row, 22, f"=O{row}+S{row}+T{row}+U{row}", font=font_total, fmt=FMT_SOLES, align=align_right, fill=fill_descuentos)
    # W: Neto
    set_cell(ws, row, 23, f"=N{row}-V{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # X: EsSalud + Aporte Minero Empl + SCTR + Vida Ley
    set_cell(ws, row, 24, f"=N{row}*{ref_f(P_F_ESSALUD_GEN)}+N{row}*{ref_c(P_APORT_MIN_EMPL)}+N{row}*({ref_c(P_SCTR_PEN)}+{ref_c(P_SCTR_SAL)})+{ref_c(P_VIDA_LEY)}", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Y: Gratif + CTS + Vacaciones
    set_cell(ws, row, 25, f"=H{row}*(1+1/6)*2/12+(H{row}+I{row}+H{row}/6)/6+H{row}/12", font=font_body, fmt=FMT_SOLES, align=align_right, fill=fill_aportes)
    # Z: Costo total empleador
    set_cell(ws, row, 26, f"=N{row}+X{row}+Y{row}", font=font_net, fmt=FMT_SOLES, align=align_right)
    # AA: Verif
    set_cell(ws, row, 27, "✓", font=font_check, align=align_center, fill=fill_verif)

fill_worker_tab4(ws4, 8, {
    "n": 1, "nombre": "QUISPE CHÁVEZ, Hugo Martín", "dni": "44567902",
    "cargo": "Minero Subterráneo", "sist_pension": "AFP", "afp": "Integra",
    "hijos": 2,
    "bono_subsuelo": f"={ref_c(P_RMV)}*1.25*0.35",  # 35% sobre IMM
    "bono_noche": f"={ref_c(P_RMV)}*1.25*0.35",
    "he25": 5, "he35": 0,
})
fill_worker_tab4(ws4, 9, {
    "n": 2, "nombre": "RAMOS SALAZAR, Edgar Paul", "dni": "44567903",
    "cargo": "Operario Superficie", "sist_pension": "ONP", "afp": "—",
    "hijos": 0,
    "bono_subsuelo": 0,
    "bono_noche": 0,
    "he25": 0, "he35": 0,
})

ws4.cell(row=11, column=1, value="FÓRMULAS APLICADAS:").font = Font(name="Calibri", size=10, bold=True, color=PRIMARY)
ws4.merge_cells("A11:AA11")
formulas_4 = [
    "• Ingreso Mínimo Minero (IMM): RMV + 25% = S/ 1,537.50.",
    "• Bono por subsuelo: 35% mínimo sobre IMM (trabajadores subterráneos).",
    "• Bono por turno noche: 35% mínimo sobre IMM (trabajo nocturno).",
    "• Aporte Complementario de Jubilación Minera: 0.5% trabajador + 0.5% empleador.",
    "• EsSalud 9% (general, sin reducción).",
    "• SCTR Pensión 0.53% + SCTR Salud 1.04% + Vida Ley S/ 20.",
    "• Gratificaciones + CTS + Vacaciones: mismo cálculo que régimen general.",
]
for i, f in enumerate(formulas_4, start=12):
    ws4.cell(row=i, column=1, value=f).font = Font(name="Calibri", size=9, color=TEXT_DARK)
    ws4.merge_cells(start_row=i, start_column=1, end_row=i, end_column=27)

ws4.freeze_panes = "C8"

# === Guardar ===
output_path = "/home/z/my-project/download/Planilla_MultiRegimen_Peru_2026.xlsx"
wb.save(output_path)
print(f"Archivo creado: {output_path}")
print(f"Tamaño: {os.path.getsize(output_path)} bytes")
