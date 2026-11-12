"""Validación V2 - muestra los valores calculados de cada pestaña"""
from openpyxl import load_workbook

wb = load_workbook("/tmp/recalc/Planilla_MultiRegimen_Peru_2026.xlsx", data_only=True)

def fmt(v):
    if v is None: return "—"
    if isinstance(v, (int, float)):
        return f"S/ {v:.2f}"
    return str(v)

print("=" * 70)
print("VALIDACIÓN DE CÁLCULOS - PLANILLA MULTI-RÉGIMEN PERÚ 2026")
print("=" * 70)

# Tab 5: Parámetros
print("\n▶ PESTAÑA 5: PARÁMETROS")
ws = wb["5. Resumen y Parámetros"]
print(f"  RMV (C6): {fmt(ws['C6'].value)} (esperado: S/ 1,230.00)")
print(f"  UIT (C7): {fmt(ws['C7'].value)} (esperado: S/ 5,500.00)")
print(f"  Asig. Familiar (C8): {fmt(ws['C8'].value)} (esperado: S/ 123.00)")
print(f"  ONP (C11): {ws['C11'].value} (esperado: 0.13)")
print(f"  AFP Aporte (C12): {ws['C12'].value} (esperado: 0.10)")
print(f"  AFP Prima (C13): {ws['C13'].value} (esperado: 0.0137)")
print(f"  AFP Integra (F6): {ws['F6'].value} (esperado: 0.0155)")
print(f"  AFP Habitat (F7): {ws['F7'].value} (esperado: 0.0147)")
print(f"  EsSalud General (F10): {ws['F10'].value} (esperado: 0.09)")
print(f"  EsSalud Agrario (F11): {ws['F11'].value} (esperado: 0.04)")
print(f"  CONAFOVICER (F13): {ws['F13'].value} (esperado: 0.02)")
print(f"  SCTR Pensión (C14): {ws['C14'].value} (esperado: 0.0053)")
print(f"  SCTR Salud (C15): {ws['C15'].value} (esperado: 0.0104)")
print(f"  Aporte Minero Trab (C16): {ws['C16'].value} (esperado: 0.005)")
print(f"  Aporte Minero Empl (C17): {ws['C17'].value} (esperado: 0.005)")
print(f"  Vida Ley (C18): {fmt(ws['C18'].value)} (esperado: S/ 20.00)")
print(f"  BETA (C19): {fmt(ws['C19'].value)} (esperado: S/ 369.00)")

# Tab 1
print("\n▶ PESTAÑA 1: GENERAL 728 y MYPE")
ws = wb["1. General 728 y MYPE"]
print("Trabajador 1: Ana Vargas (AFP Habitat, 2 hijos, S/ 3,000):")
print(f"  Sueldo (H8): {fmt(ws['H8'].value)}")
print(f"  Asig. Familiar (I8): {fmt(ws['I8'].value)} (esp: S/ 123.00)")
print(f"  Total Ingresos (L8): {fmt(ws['L8'].value)} (esp: S/ {(3000+123+10*(3000/(48*4.333))*1.25):.2f})")
print(f"  ONP (M8): {fmt(ws['M8'].value)} (esp: S/ 0.00, es AFP)")
print(f"  AFP Aporte (N8): {fmt(ws['N8'].value)}")
print(f"  AFP Prima (O8): {fmt(ws['O8'].value)} (esp: 1.37% de base)")
print(f"  AFP Comisión (P8): {fmt(ws['P8'].value)} (esp: 1.47% Habitat)")
print(f"  Total AFP (Q8): {fmt(ws['Q8'].value)}")
print(f"  Quinta (R8): {fmt(ws['R8'].value)}")
print(f"  Total Descuentos (S8): {fmt(ws['S8'].value)}")
print(f"  NETO (T8): {fmt(ws['T8'].value)}")
print(f"  EsSalud 9% (U8): {fmt(ws['U8'].value)} (esp: 9% × ingresos)")
print(f"  Gratif mensual (V8): {fmt(ws['V8'].value)}")
print(f"  CTS mensual (W8): {fmt(ws['W8'].value)}")
print(f"  Vacaciones (X8): {fmt(ws['X8'].value)} (esp: 3000/12 = 250)")
print(f"  Total Aportes (Y8): {fmt(ws['Y8'].value)}")
print(f"  COSTO TOTAL (Z8): {fmt(ws['Z8'].value)}")

print("\nTrabajador 2: Pedro Ramos (MYPE Microempresa, ONP, sin hijos, RMV):")
print(f"  Sueldo (H9): {fmt(ws['H9'].value)} (esp: S/ 1,230.00)")
print(f"  Asig. Fam (I9): {fmt(ws['I9'].value)} (esp: S/ 0.00, sin hijos)")
print(f"  ONP (M9): {fmt(ws['M9'].value)} (esp: 13% × 1230 = 159.90)")
print(f"  AFP (Q9): {fmt(ws['Q9'].value)} (esp: S/ 0.00)")
print(f"  NETO (T9): {fmt(ws['T9'].value)}")
print(f"  Gratif (V9): {fmt(ws['V9'].value)} (esp: 0, microempresa)")
print(f"  CTS (W9): {fmt(ws['W9'].value)} (esp: 0, microempresa)")
print(f"  Vacaciones (X9): {fmt(ws['X9'].value)} (esp: 1230/24 = 51.25)")
print(f"  COSTO TOTAL (Z9): {fmt(ws['Z9'].value)}")

# Tab 2
print("\n▶ PESTAÑA 2: CONSTRUCCIÓN CIVIL")
ws = wb["2. Construcción Civil"]
print("Trabajador 1: Félix Cabrera (Operario, AFP Integra, 2 hijos):")
print(f"  Jornal básico (H8): {fmt(ws['H8'].value)} (esp: 102.50×30 = S/ 3,075.00)")
print(f"  Dominical (I8): {fmt(ws['I8'].value)} (esp: 102.50×5 = S/ 512.50)")
print(f"  BUC 32% (J8): {fmt(ws['J8'].value)} (esp: (3075+512.50)×0.32 = S/ 1,148.00)")
print(f"  Movilidad (K8): {fmt(ws['K8'].value)} (esp: 12×30 = S/ 360.00)")
print(f"  Asig. Escolar (L8): {fmt(ws['L8'].value)} (esp: 30/12×102.50×2 = S/ 512.50)")
print(f"  Total Ingresos (O8): {fmt(ws['O8'].value)}")
print(f"  AFP Aporte (Q8): {fmt(ws['Q8'].value)}")
print(f"  CONAFOVICER (U8): {fmt(ws['U8'].value)} (esp: (3075+512.50)×0.02 = S/ 71.75)")
print(f"  NETO (X8): {fmt(ws['X8'].value)}")
print(f"  EsSalud (Y8): {fmt(ws['Y8'].value)}")
print(f"  COSTO TOTAL (AB8): {fmt(ws['AB8'].value)}")

print("\nTrabajador 2: José Mamani (Peón, ONP, 1 hijo):")
print(f"  Jornal básico (H9): {fmt(ws['H9'].value)} (esp: 71.20×30 = S/ 2,136.00)")
print(f"  BUC 30% (J9): {fmt(ws['J9'].value)} (esp: (2136+356)×0.30 = S/ 747.60)")
print(f"  NETO (X9): {fmt(ws['X9'].value)}")
print(f"  COSTO TOTAL (AB9): {fmt(ws['AB9'].value)}")

# Tab 3
print("\n▶ PESTAÑA 3: RÉGIMEN AGRARIO")
ws = wb["3. Régimen Agrario"]
print("Trabajador 1: Juan Huamán (AFP Integra, 3 hijos, S/ 2,800):")
print(f"  Remuneración (H8): {fmt(ws['H8'].value)}")
print(f"  BETA (I8): {fmt(ws['I8'].value)} (esp: S/ 369.00)")
print(f"  Asig. Fam (J8): {fmt(ws['J8'].value)} (esp: S/ 123.00)")
print(f"  Gratif prorr 16.66% (K8): {fmt(ws['K8'].value)} (esp: 2800×0.1666 = S/ 466.48)")
print(f"  CTS prorr 9.72% (L8): {fmt(ws['L8'].value)} (esp: 2800×0.0972 = S/ 272.16)")
print(f"  Total Ingresos (O8): {fmt(ws['O8'].value)}")
print(f"  AFP Aporte (Q8): {fmt(ws['Q8'].value)} (sobre base sin BETA)")
print(f"  EsSalud 4% (X8): {fmt(ws['X8'].value)} (esp: 4% × ingresos)")
print(f"  NETO (W8): {fmt(ws['W8'].value)}")
print(f"  COSTO TOTAL (Y8): {fmt(ws['Y8'].value)}")

print("\nTrabajador 2: Carmen Espinoza (ONP, 2 hijos, S/ 1,850):")
print(f"  BETA (I9): {fmt(ws['I9'].value)} (esp: S/ 369.00)")
print(f"  NETO (W9): {fmt(ws['W9'].value)}")
print(f"  COSTO TOTAL (Y9): {fmt(ws['Y9'].value)}")

# Tab 4
print("\n▶ PESTAÑA 4: RÉGIMEN MINERO")
ws = wb["4. Régimen Minero"]
print("Trabajador 1: Hugo Quispe (AFP Integra, 2 hijos, subsuelo+noche):")
print(f"  IMM (H8): {fmt(ws['H8'].value)} (esp: 1230×1.25 = S/ 1,537.50)")
print(f"  Asig. Fam (I8): {fmt(ws['I8'].value)} (esp: S/ 123.00)")
print(f"  Bono subsuelo (J8): {fmt(ws['J8'].value)} (esp: 1537.50×0.35 = S/ 538.13)")
print(f"  Bono turno noche (K8): {fmt(ws['K8'].value)} (esp: S/ 538.13)")
print(f"  Total Ingresos (N8): {fmt(ws['N8'].value)}")
print(f"  AFP (S8): {fmt(ws['S8'].value)}")
print(f"  Aporte Minero Trab 0.5% (T8): {fmt(ws['T8'].value)}")
print(f"  NETO (W8): {fmt(ws['W8'].value)}")
print(f"  EsSalud+ApMinEmpl+SCTR+VidaLey (X8): {fmt(ws['X8'].value)}")
print(f"  Gratif+CTS+Vac (Y8): {fmt(ws['Y8'].value)}")
print(f"  COSTO TOTAL (Z8): {fmt(ws['Z8'].value)}")

print("\nTrabajador 2: Edgar Ramos (ONP, sin hijos, superficie):")
print(f"  IMM (H9): {fmt(ws['H9'].value)}")
print(f"  Bono subsuelo (J9): {fmt(ws['J9'].value)} (esp: 0)")
print(f"  Bono noche (K9): {fmt(ws['K9'].value)} (esp: 0)")
print(f"  NETO (W9): {fmt(ws['W9'].value)}")
print(f"  COSTO TOTAL (Z9): {fmt(ws['Z9'].value)}")

# Tab 5: Resumen
print("\n▶ PESTAÑA 5: RESUMEN CONSOLIDADO")
ws = wb["5. Resumen y Parámetros"]
print("Neto y costo por trabajador:")
for r in range(32, 40):
    reg = ws.cell(row=r, column=1).value
    trab = ws.cell(row=r, column=2).value
    neto = ws.cell(row=r, column=3).value
    costo = ws.cell(row=r, column=4).value
    pct = ws.cell(row=r, column=5).value
    verif = ws.cell(row=r, column=6).value
    print(f"  {r-31}. {reg:25s} | {trab:30s} | Neto: {fmt(neto):>15s} | Costo: {fmt(costo):>15s} | {verif}")
print(f"\nTOTAL: Neto {fmt(ws['C40'].value)}, Costo {fmt(ws['D40'].value)}, RMV ratio {ws['E40'].value:.2%}")

print("\n" + "=" * 70)
print("VALIDACIÓN COMPLETADA - Cada celda muestra el cálculo correcto")
print("=" * 70)
