"""
Validación del Excel: usa LibreOffice para recalcular las fórmulas y verificar los valores.
"""
import subprocess
import os
from openpyxl import load_workbook

xlsx_path = "/home/z/my-project/download/Planilla_MultiRegimen_Peru_2026.xlsx"
recalc_path = "/tmp/recalc"

# Convertir a xlsx recalculado usando LibreOffice
os.makedirs(recalc_path, exist_ok=True)
result = subprocess.run(
    ["libreoffice", "--headless", "--calc", "--convert-to", "xlsx", "--outdir", recalc_path, xlsx_path],
    capture_output=True, text=True, timeout=60
)
print("LibreOffice stdout:", result.stdout[:200])
print("LibreOffice stderr:", result.stderr[:200])

recalc_file = os.path.join(recalc_path, "Planilla_MultiRegimen_Peru_2026.xlsx")
if not os.path.exists(recalc_file):
    print("ERROR: No se generó el archivo recalculado")
    exit(1)

# Cargar con data_only=True para ver los valores calculados
wb = load_workbook(recalc_file, data_only=True)

print(f"\n=== VERIFICACIÓN DE CÁLCULOS ===\n")

# Tab 1: General 728
print("--- PESTAÑA 1: General 728 y MYPE ---")
ws = wb["1. General 728 y MYPE"]
print(f"Trabajador 1 (Ana Vargas - General 728, AFP Habitat, 2 hijos, S/ 3,000):")
print(f"  Sueldo: S/ {ws['H8'].value}")
print(f"  Asignación familiar: S/ {ws['I8'].value} (esperado: S/ 123)")
print(f"  Total ingresos: S/ {ws['L8'].value}")
print(f"  ONP: S/ {ws['M8'].value} (esperado: 0, es AFP)")
print(f"  AFP Aporte (10%): S/ {ws['N8'].value}")
print(f"  AFP Prima (1.37%): S/ {ws['O8'].value}")
print(f"  AFP Comisión (Habitat 1.47%): S/ {ws['P8'].value}")
print(f"  Total AFP: S/ {ws['Q8'].value}")
print(f"  Quinta categoría: S/ {ws['R8'].value}")
print(f"  Total descuentos: S/ {ws['S8'].value}")
print(f"  NETO a pagar: S/ {ws['T8'].value}")
print(f"  EsSalud 9%: S/ {ws['U8'].value}")
print(f"  Gratif mensual: S/ {ws['V8'].value}")
print(f"  CTS mensual: S/ {ws['W8'].value}")
print(f"  Vacaciones mensual: S/ {ws['X8'].value}")
print(f"  Total aportes/prov: S/ {ws['Y8'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['Z8'].value}")

print(f"\nTrabajador 2 (Pedro Ramos - MYPE Microempresa, ONP, sin hijos, S/ 1,230):")
print(f"  Sueldo (RMV): S/ {ws['H9'].value} (esperado: S/ 1,230)")
print(f"  Asignación familiar: S/ {ws['I9'].value} (esperado: 0)")
print(f"  Total ingresos: S/ {ws['L9'].value}")
print(f"  ONP (13%): S/ {ws['M9'].value}")
print(f"  AFP: S/ {ws['Q9'].value} (esperado: 0)")
print(f"  Quinta: S/ {ws['R9'].value}")
print(f"  NETO a pagar: S/ {ws['T9'].value}")
print(f"  EsSalud 9%: S/ {ws['U9'].value}")
print(f"  Gratif (microempresa = 0): S/ {ws['V9'].value}")
print(f"  CTS (microempresa = 0): S/ {ws['W9'].value}")
print(f"  Vacaciones (MYPE 15 días): S/ {ws['X9'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['Z9'].value}")

print(f"\n--- PESTAÑA 2: Construcción Civil ---")
ws = wb["2. Construcción Civil"]
print(f"Trabajador 1 (Félix Cabrera - Operario, AFP Integra, 2 hijos):")
print(f"  Jornal básico (S/102.50×30): S/ {ws['H8'].value} (esperado: S/ 3,075)")
print(f"  Dominical (S/102.50×5): S/ {ws['I8'].value} (esperado: S/ 512.50)")
print(f"  BUC (32% sobre jornal+dominical): S/ {ws['J8'].value} (esperado: S/ {3075+512.50}*0.32 = S/ {(3075+512.50)*0.32:.2f})")
print(f"  Movilidad: S/ {ws['K8'].value} (esperado: S/ 360)")
print(f"  Asig escolar: S/ {ws['L8'].value}")
print(f"  Total ingresos: S/ {ws['O8'].value}")
print(f"  CONAFOVICER 2%: S/ {ws['U8'].value} (esperado: S/ {(3075+512.50)*0.02:.2f})")
print(f"  NETO a pagar: S/ {ws['X8'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['AC8'].value}")

print(f"\nTrabajador 2 (José Mamani - Peón, ONP, 1 hijo):")
print(f"  Jornal básico (S/71.20×30): S/ {ws['H9'].value} (esperado: S/ 2,136)")
print(f"  BUC (30% peón): S/ {ws['J9'].value} (esperado: S/ {(2136+71.20*5)*0.30:.2f})")
print(f"  NETO a pagar: S/ {ws['X9'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['AC9'].value}")

print(f"\n--- PESTAÑA 3: Régimen Agrario ---")
ws = wb["3. Régimen Agrario"]
print(f"Trabajador 1 (Juan Huamán - AFP Integra, 3 hijos, S/ 2,800):")
print(f"  Remuneración: S/ {ws['H8'].value}")
print(f"  BETA (30% RMV): S/ {ws['I8'].value} (esperado: S/ 369)")
print(f"  Asig familiar: S/ {ws['J8'].value} (esperado: S/ 123)")
print(f"  Gratif prorrateada 16.66%: S/ {ws['K8'].value} (esperado: S/ {2800*0.1666:.2f})")
print(f"  CTS prorrateada 9.72%: S/ {ws['L8'].value} (esperado: S/ {2800*0.0972:.2f})")
print(f"  Total ingresos: S/ {ws['O8'].value}")
print(f"  ONP/AFP sobre base sin BETA: S/ {ws['P8'].value}")
print(f"  EsSalud Agrario 4%: S/ {ws['W8'].value}")
print(f"  NETO a pagar: S/ {ws['R8'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['V8'].value}")

print(f"\nTrabajador 2 (Carmen Espinoza - ONP, 2 hijos, S/ 1,850):")
print(f"  BETA: S/ {ws['I9'].value}")
print(f"  NETO a pagar: S/ {ws['R9'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['V9'].value}")

print(f"\n--- PESTAÑA 4: Régimen Minero ---")
ws = wb["4. Régimen Minero"]
print(f"Trabajador 1 (Hugo Quispe - AFP Integra, 2 hijos, subsuelo+noche):")
print(f"  IMM (RMV×1.25): S/ {ws['H8'].value} (esperado: S/ 1,537.50)")
print(f"  Asig familiar: S/ {ws['I8'].value}")
print(f"  Bono subsuelo 35%: S/ {ws['J8'].value} (esperado: S/ {1537.50*0.35:.2f})")
print(f"  Bono turno noche 35%: S/ {ws['K8'].value}")
print(f"  Total ingresos: S/ {ws['N8'].value}")
print(f"  Aporte Minero Trab 0.5%: S/ {ws['T8'].value}")
print(f"  NETO a pagar: S/ {ws['U8'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['AA8'].value}")

print(f"\nTrabajador 2 (Edgar Ramos - ONP, sin hijos, superficie):")
print(f"  IMM: S/ {ws['H9'].value}")
print(f"  Bono subsuelo: S/ {ws['J9'].value} (esperado: 0)")
print(f"  Bono turno noche: S/ {ws['K9'].value} (esperado: 0)")
print(f"  NETO a pagar: S/ {ws['U9'].value}")
print(f"  COSTO TOTAL EMPLEADOR: S/ {ws['AA9'].value}")

print(f"\n--- PESTAÑA 5: Resumen Consolidado ---")
ws = wb["5. Resumen y Parámetros"]
print(f"RMV: S/ {ws['C6'].value} (esperado: S/ 1,230)")
print(f"UIT: S/ {ws['C7'].value} (esperado: S/ 5,500)")
print(f"Asig Familiar: S/ {ws['C8'].value} (esperado: S/ 123)")
print(f"BETA: S/ {ws['C24'].value} (esperado: S/ 369)")
print(f"\nResumen por régimen:")
for r in range(32, 41):
    reg = ws.cell(row=r, column=1).value
    trab = ws.cell(row=r, column=2).value
    neto = ws.cell(row=r, column=3).value
    costo = ws.cell(row=r, column=4).value
    if reg and trab:
        print(f"  {r-31}. {reg} - {trab}: Neto S/ {neto}, Costo S/ {costo}")
print(f"\nTOTAL: Neto S/ {ws['C40'].value}, Costo S/ {ws['D40'].value}")
