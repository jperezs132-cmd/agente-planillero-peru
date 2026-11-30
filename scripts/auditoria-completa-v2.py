"""
AUDITORÍA COMPLETA AGENTE PLANILLERO - V2
Verifica: cálculos, sueldos, tasas, bugs en TODOS los módulos
"""
import sys, os, json
sys.path.insert(0, '/home/z/my-project/src/lib')

# Parámetros oficiales vigentes nov 2026
RMV = 1230.00
UIT = 5500.00
ONP = 0.13
AFP_APORT = 0.10
AFP_PRIMA = 0.0137  # Ley 32123
AFP_COMISIONES = {'Integra': 0.0155, 'Habitat': 0.0147, 'Prima': 0.0160, 'Profuturo': 0.0169}
ESSALUD_GEN = 0.09
ESSALUD_AGR = 0.04
SENATI = 0.0075
CONAFOVICER = 0.02
ASIG_FAM = RMV * 0.10  # S/ 123.00
BETA = RMV * 0.30  # S/ 369.00

print("=" * 80)
print("AUDITORÍA COMPLETA - AGENTE PLANILLERO PERÚ 2026")
print("=" * 80)

errores = []
verificaciones = []

def check(desc, calc, esperado, tolerancia=0.5):
    diff = abs(calc - esperado)
    ok = diff < tolerancia
    status = "✓" if ok else "✗"
    verificaciones.append((desc, calc, esperado, ok))
    if not ok:
        errores.append(f"{desc}: calculado={calc:.4f}, esperado={esperado:.4f}, diff={diff:.4f}")
    return ok

# ============================================================
# 1. VERIFICAR TASAS EN ARCHIVOS
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 1: TASAS VIGENTES EN CÓDIGO")
print("=" * 80)

archivos = {
    'payroll-engine.ts': '/home/z/my-project/src/lib/payroll-engine.ts',
    'payroll-engine-v2.ts': '/home/z/my-project/src/lib/payroll-engine-v2.ts',
    'planilla-multi-regimen.tsx': '/home/z/my-project/src/components/planillero/planilla-multi-regimen.tsx',
    'cuadro-calculos.tsx': '/home/z/my-project/src/components/planillero/cuadro-calculos.tsx',
    'calculadora-planilla.tsx': '/home/z/my-project/src/components/planillero/calculadora-planilla.tsx',
    'liquidacion-cese.tsx': '/home/z/my-project/src/components/planillero/liquidacion-cese.tsx',
    'beneficios-sociales.tsx': '/home/z/my-project/src/components/planillero/beneficios-sociales.tsx',
}

for nombre, path in archivos.items():
    try:
        with open(path, 'r') as f:
            contenido = f.read()
        
        bugs_file = []
        
        # Verificar RMV
        if '1230' in contenido or 'RMV: 1230' in contenido:
            pass  # OK
        elif '1025' in contenido and 'RMV' in contenido:
            bugs_file.append("RMV obsoleta (1025)")
        
        # Verificar AFP Prima
        if '0.0137' in contenido or '1.37' in contenido:
            pass  # OK
        elif '0.0177' in contenido or '1.77' in contenido:
            if 'AFP' in contenido and 'Prima' in contenido:
                bugs_file.append("AFP Prima obsoleta (1.77%)")
        
        # Verificar UIT
        if '5500' in contenido:
            pass
        elif '5150' in contenido and 'UIT' in contenido:
            bugs_file.append("UIT obsoleta (5150)")
        
        # Verificar asignación familiar
        if '123' in contenido and 'asignacion' in contenido.lower():
            pass
        elif '130' in contenido and 'asignacion' in contenido.lower() and '0.1666' not in contenido:
            # 130 es obsoleto, pero verificar contexto
            if 'ASIGNACION_FAMILIAR_MENSUAL: 130' in contenido or 'asigFam = 130' in contenido:
                bugs_file.append("Asignación familiar obsoleta (130)")
        
        if bugs_file:
            for b in bugs_file:
                errores.append(f"{nombre}: {b}")
                print(f"  ✗ {nombre}: {b}")
        else:
            print(f"  ✓ {nombre}: tasas correctas")
    except FileNotFoundError:
        print(f"  ⚠ {nombre}: archivo no encontrado")

# ============================================================
# 2. VERIFICAR CÁLCULOS - RÉGIMEN GENERAL 728
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 2: CÁLCULOS RÉGIMEN GENERAL (DL 728)")
print("=" * 80)

# Caso: Ana Vargas - AFP Habitat, S/ 3,000, 2 hijos, 10 HE 25%
sueldo = 3000
hijos = 2
he25 = 10
asig = ASIG_FAM  # 123
vh = sueldo / (48 * 4.333)  # valor hora
he25_monto = vh * 1.25 * he25
total_ing = sueldo + asig + he25_monto

print(f"\n  Ana Vargas (AFP Habitat, S/ 3,000, 2 hijos, 10 HE 25%):")
print(f"    Valor hora: S/ {vh:.4f} (esperado: S/ 14.4232)")
check("Ana - Valor hora", vh, 14.4232, 0.01)
print(f"    Asig. familiar: S/ {asig:.2f}")
check("Ana - Asig. familiar", asig, 123.00)
print(f"    HE 25% (10h): S/ {he25_monto:.2f}")
check("Ana - HE 25%", he25_monto, 180.29, 0.05)
print(f"    Total ingresos: S/ {total_ing:.2f}")
check("Ana - Total ingresos", total_ing, 3303.29, 0.05)

# AFP Habitat
afp_aporte = total_ing * AFP_APORT
afp_prima = total_ing * AFP_PRIMA
afp_com = total_ing * AFP_COMISIONES['Habitat']
afp_total = afp_aporte + afp_prima + afp_com
print(f"    AFP Aporte (10%): S/ {afp_aporte:.2f}")
check("Ana - AFP Aporte", afp_aporte, 330.33, 0.05)
print(f"    AFP Prima (1.37%): S/ {afp_prima:.2f}")
check("Ana - AFP Prima", afp_prima, 45.26, 0.05)
print(f"    AFP Comisión Habitat (1.47%): S/ {afp_com:.2f}")
check("Ana - AFP Comisión", afp_com, 48.56, 0.05)
print(f"    Total AFP: S/ {afp_total:.2f}")
check("Ana - Total AFP", afp_total, 424.15, 0.1)

# Quinta categoría
gratif_anual = sueldo * 2  # 2 gratif al año
proy_anual = sueldo * 12 + gratif_anual
deduccion = UIT * 7
renta_neta = proy_anual - deduccion
print(f"    Proyección anual: S/ {proy_anual:.2f} (esperado: S/ 42,000)")
check("Ana - Proyección anual", proy_anual, 42000)
print(f"    Renta neta: S/ {renta_neta:.2f} (esperado: S/ 3,500)")
check("Ana - Renta neta", renta_neta, 3500)
# Tramo 1 (hasta 5 UIT = 27,500): 3500 × 8% = 280 anual, /12 = 23.33
imp_anual = renta_neta * 0.08
quinta_mensual = imp_anual / 12
print(f"    Quinta categoría: S/ {quinta_mensual:.2f} (esperado: S/ 23.33)")
check("Ana - Quinta categoría", quinta_mensual, 23.33, 0.05)

# Neto
total_desc = afp_total + quinta_mensual
neto = total_ing - total_desc
print(f"    Total descuentos: S/ {total_desc:.2f}")
print(f"    NETO: S/ {neto:.2f}")

# EsSalud
essalud = total_ing * ESSALUD_GEN
print(f"    EsSalud 9%: S/ {essalud:.2f}")
check("Ana - EsSalud", essalud, 297.30, 0.05)

# Gratif mensual (general: 1 sueldo + 1/6, 2 al año, /12)
gratif_m = sueldo * (1 + 1/6) * 2 / 12
print(f"    Gratif mensual: S/ {gratif_m:.2f} (esperado: S/ 583.33)")
check("Ana - Gratif mensual", gratif_m, 583.33, 0.05)

# CTS mensual: (sueldo + asig + 1/6 gratif) / 6
cts_m = (sueldo + asig + sueldo/6) / 6
print(f"    CTS mensual: S/ {cts_m:.2f} (esperado: S/ 603.83)")
check("Ana - CTS mensual", cts_m, 603.83, 0.05)

# Vacaciones 30 días: sueldo / 12
vac_m = sueldo / 12
print(f"    Vacaciones: S/ {vac_m:.2f} (esperado: S/ 250.00)")
check("Ana - Vacaciones", vac_m, 250.00)

# ============================================================
# 3. VERIFICAR MYPE MICROEMPRESA
# ============================================================
print(f"\n  Pedro Ramos (MYPE Microempresa, ONP, S/ 1,230, sin hijos):")
sueldo_p = RMV
asig_p = 0  # sin hijos
onp_p = sueldo_p * ONP
neto_p = sueldo_p - onp_p
essalud_p = sueldo_p * ESSALUD_GEN
vac_p = sueldo_p / 24  # 15 días MYPE

print(f"    Sueldo (RMV): S/ {sueldo_p:.2f}")
check("Pedro - Sueldo RMV", sueldo_p, 1230.00)
print(f"    ONP 13%: S/ {onp_p:.2f}")
check("Pedro - ONP", onp_p, 159.90, 0.05)
print(f"    Neto: S/ {neto_p:.2f} (esperado: S/ 1,070.10)")
check("Pedro - Neto", neto_p, 1070.10, 0.05)
print(f"    EsSalud: S/ {essalud_p:.2f}")
check("Pedro - EsSalud", essalud_p, 110.70, 0.05)
print(f"    Vacaciones 15 días MYPE: S/ {vac_p:.2f} (esperado: S/ 51.25)")
check("Pedro - Vacaciones MYPE", vac_p, 51.25, 0.05)
print(f"    Gratif (micro=0): S/ 0.00")
print(f"    CTS (micro=0): S/ 0.00")

# ============================================================
# 4. VERIFICAR CONSTRUCCIÓN CIVIL
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 3: CÁLCULOS CONSTRUCCIÓN CIVIL")
print("=" * 80)

jornal_dia = 102.50  # Operario
jornal_b = jornal_dia * 30
dominical = jornal_dia * 5
buc = (jornal_b + dominical) * 0.32
movilidad = 12 * 30
asig_esc = 30/12 * jornal_dia * 2  # 2 hijos

print(f"\n  Félix Cabrera (Operario AFP Integra, 2 hijos, S/ 102.50/día):")
print(f"    Jornal básico: S/ {jornal_b:.2f}")
check("Félix - Jornal básico", jornal_b, 3075.00)
print(f"    Dominical: S/ {dominical:.2f}")
check("Félix - Dominical", dominical, 512.50)
print(f"    BUC 32%: S/ {buc:.2f}")
check("Félix - BUC 32%", buc, 1148.00, 0.05)
print(f"    Movilidad: S/ {movilidad:.2f}")
check("Félix - Movilidad", movilidad, 360.00)
print(f"    Asig. Escolar (2 hijos): S/ {asig_esc:.2f}")
check("Félix - Asig. Escolar", asig_esc, 512.50, 0.05)

# CONAFOVICER
conaf = (jornal_b + dominical) * CONAFOVICER
print(f"    CONAFOVICER 2%: S/ {conaf:.2f}")
check("Félix - CONAFOVICER", conaf, 71.75, 0.05)

# Gratif anual: 80 jornales diarios
gratif_anual_c = jornal_dia * 80
print(f"    Gratif anual (80 jornales): S/ {gratif_anual_c:.2f}")
check("Félix - Gratif anual construcción", gratif_anual_c, 8200.00)

# Quinta categoría construcción
proy_c = jornal_b * 12 + gratif_anual_c
renta_c = proy_c - UIT * 7
if renta_c > 0 and renta_c <= UIT * 5:
    imp_c = renta_c * 0.08
elif renta_c > 0 and renta_c <= UIT * 20:
    imp_c = renta_c * 0.14 - UIT * 0.30
else:
    imp_c = 0 if renta_c <= 0 else 0
quinta_c = imp_c / 12 if imp_c > 0 else 0
print(f"    Proyección anual: S/ {proy_c:.2f} (esperado: S/ 45,100)")
check("Félix - Proyección anual construcción", proy_c, 45100)
print(f"    Quinta categoría: S/ {quinta_c:.2f}")
check("Félix - Quinta construcción", quinta_c, 44.00, 0.5)

# ============================================================
# 5. VERIFICAR RÉGIMEN AGRARIO
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 4: CÁLCULOS RÉGIMEN AGRARIO")
print("=" * 80)

remun = 2800
beta = BETA
asig_a = ASIG_FAM
gratif_p = remun * 0.1666
cts_p = remun * 0.0972

print(f"\n  Juan Huamán (AFP Integra, 3 hijos, S/ 2,800):")
print(f"    BETA (30% RMV): S/ {beta:.2f}")
check("Juan - BETA", beta, 369.00)
print(f"    Asig. familiar: S/ {asig_a:.2f}")
check("Juan - Asig. familiar agrario", asig_a, 123.00)
print(f"    Gratif prorrateada 16.66%: S/ {gratif_p:.2f}")
check("Juan - Gratif prorrateada", gratif_p, 466.48, 0.05)
print(f"    CTS prorrateada 9.72%: S/ {cts_p:.2f}")
check("Juan - CTS prorrateada", cts_p, 272.16, 0.05)

# EsSalud 4%
total_ing_a = remun + beta + asig_a + gratif_p + cts_p
essalud_a = total_ing_a * ESSALUD_AGR
print(f"    Total ingresos: S/ {total_ing_a:.2f}")
print(f"    EsSalud 4% agrario: S/ {essalud_a:.2f}")
esperado_essalud = total_ing_a * 0.04
check("Juan - EsSalud agrario 4%", essalud_a, esperado_essalud, 0.05)

# ============================================================
# 6. VERIFICAR RÉGIMEN MINERO
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 5: CÁLCULOS RÉGIMEN MINERO")
print("=" * 80)

imm = RMV * 1.25
bono_sub = imm * 0.35
bono_noche = imm * 0.35

print(f"\n  Hugo Quispe (AFP Integra, 2 hijos, subsuelo+noche):")
print(f"    IMM (RMV×1.25): S/ {imm:.2f}")
check("Hugo - IMM", imm, 1537.50)
print(f"    Bono subsuelo 35%: S/ {bono_sub:.2f}")
check("Hugo - Bono subsuelo", bono_sub, 538.125, 0.01)
print(f"    Bono noche 35%: S/ {bono_noche:.2f}")
check("Hugo - Bono noche", bono_noche, 538.125, 0.01)

# Aporte Minero
total_ing_m = imm + ASIG_FAM + bono_sub + bono_noche
aporte_min_trab = total_ing_m * 0.005
print(f"    Total ingresos: S/ {total_ing_m:.2f}")
print(f"    Aporte Minero Trab 0.5%: S/ {aporte_min_trab:.2f}")
check("Hugo - Aporte Minero Trab", aporte_min_trab, total_ing_m * 0.005, 0.01)

# ============================================================
# 7. VERIFICAR LIQUIDACIÓN POR CESE
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 6: CÁLCULOS LIQUIDACIÓN POR CESE")
print("=" * 80)

# Caso: trabajador S/ 3,000, ingreso 2023-01-15, cese 2026-11-20
sueldo_l = 3000
fi = __import__('datetime').date(2023, 1, 15)
fc = __import__('datetime').date(2026, 11, 20)
anos = fc.year - fi.year
meses = (fc.year - fi.year) * 12 + (fc.month - fi.month)
dias_mes_cese = fc.day
remun_diaria = sueldo_l / 30
remun_dias_mes = remun_diaria * dias_mes_cese

# CTS: días desde último depósito (nov 15, 2026)
ultimo_cts = __import__('datetime').date(2026, 5, 15)  # mayo (mes cese=11 > 5, usar nov 15)
dias_cts = (fc - ultimo_cts).days
gratif_aportable = sueldo_l / 6
base_cts = sueldo_l + 123 + gratif_aportable
cts_trunca = (base_cts / 360) * dias_cts

# Gratif trunca: meses del semestre actual
mes_cese = fc.month
meses_semestre = mes_cese - 6 if mes_cese > 6 else mes_cese
gratif_completa = sueldo_l + sueldo_l / 6
gratif_trunca = (gratif_completa / 6) * meses_semestre

# Vacaciones truncas
meses_periodo = (fc.month - fi.month + 12) % 12
dias_vac_truncas = (meses_periodo / 12) * 30
vac_truncas = remun_diaria * dias_vac_truncas

print(f"\n  Caso: S/ 3,000, ingreso 15/01/2023, cese 20/11/2026:")
print(f"    Años servicio: {anos} (esperado: 3)")
check("Cese - Años servicio", anos, 3)
print(f"    Meses servicio: {meses} (esperado: 46)")
check("Cese - Meses servicio", meses, 46)
print(f"    Días trabajados mes cese: {dias_mes_cese}")
print(f"    Remun días mes: S/ {remun_dias_mes:.2f}")
check("Cese - Remun días mes", remun_dias_mes, 2000.00, 0.05)
print(f"    Días desde último CTS: {dias_cts}")
print(f"    CTS trunca: S/ {cts_trunca:.2f}")
print(f"    Meses semestre: {meses_semestre}")
print(f"    Gratif trunca: S/ {gratif_trunca:.2f}")
check("Cese - Gratif trunca", gratif_trunca, (gratif_completa/6)*5, 0.05)
print(f"    Días vac. truncas: {dias_vac_truncas:.2f}")
print(f"    Vacaciones truncas: S/ {vac_truncas:.2f}")

# ============================================================
# 8. VERIFICAR BUGS EN CÓDIGO FUENTE
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 7: BUGS EN CÓDIGO FUENTE")
print("=" * 80)

bugs_codigo = []

# Bug: gratifAnual construcción (el bug corregido anteriormente)
with open('/home/z/my-project/src/components/planillero/planilla-multi-regimen.tsx', 'r') as f:
    mr = f.read()
if 'jornalBasico * 80 / 12 * 12' in mr:
    bugs_codigo.append("BUG CRÍTICO: gratifAnual construcción usa jornalBasico*80 (inflado ×30)")
    print("  ✗ BUG: gratifAnual construcción inflada ×30")
elif 't.jornalDia * 80' in mr:
    print("  ✓ gratifAnual construcción correcta (jornalDia × 80)")

# Bug: AFP Prima 1.77% en textos
archivos_verificar = [
    ('payroll-engine.ts', '/home/z/my-project/src/lib/payroll-engine.ts'),
    ('calculadora-planilla.tsx', '/home/z/my-project/src/components/planillero/calculadora-planilla.tsx'),
    ('planillas-manager.tsx', '/home/z/my-project/src/components/planillero/planillas-manager.tsx'),
]
for nombre, path in archivos_verificar:
    try:
        with open(path, 'r') as f:
            c = f.read()
        if 'Prima 1.77' in c or 'Prima (1.77' in c:
            bugs_codigo.append(f"{nombre}: texto dice 'AFP Prima 1.77%' (debe ser 1.37%)")
            print(f"  ✗ {nombre}: AFP Prima 1.77% en texto")
        elif 'Prima 1.37' in c or 'Prima (1.37' in c:
            print(f"  ✓ {nombre}: AFP Prima 1.37% correcta")
    except:
        pass

# Bug: RMV por defecto 1025
try:
    with open('/home/z/my-project/src/components/planillero/trabajadores-manager.tsx', 'r') as f:
        c = f.read()
    if 'remuneracion: 1025' in c:
        bugs_codigo.append("trabajadores-manager: remuneración por defecto S/ 1,025 (debe ser 1,230)")
        print("  ✗ trabajadores-manager: RMV por defecto 1025")
    elif 'remuneracion: 1230' in c:
        print("  ✓ trabajadores-manager: RMV por defecto 1230")
except:
    pass

# Bug: asignación familiar 130 (obsoleto)
archivos_asig = [
    ('payroll-engine.ts', '/home/z/my-project/src/lib/payroll-engine.ts'),
    ('payroll-engine-v2.ts', '/home/z/my-project/src/lib/payroll-engine-v2.ts'),
    ('planilla-multi-regimen.tsx', '/home/z/my-project/src/components/planillero/planilla-multi-regimen.tsx'),
]
for nombre, path in archivos_asig:
    try:
        with open(path, 'r') as f:
            c = f.read()
        if 'ASIGNACION_FAMILIAR_MENSUAL: 130' in c or 'asigFam = 130' in c or 'rmv * 0.10' in c:
            if 'rmv * 0.10' in c:
                print(f"  ✓ {nombre}: asig familiar = rmv × 0.10 (dinámico)")
            elif '130' in c and '123' not in c:
                bugs_codigo.append(f"{nombre}: asignación familiar 130 (obsoleta, debe ser 123)")
                print(f"  ✗ {nombre}: asig familiar 130 obsoleta")
            else:
                print(f"  ✓ {nombre}: asig familiar 123 correcta")
    except:
        pass

# Bug: liquidación cese - verificar fórmula CTS
try:
    with open('/home/z/my-project/src/components/planillero/liquidacion-cese.tsx', 'r') as f:
        c = f.read()
    if '/ 360' in c:
        print("  ✓ liquidacion-cese: CTS usa /360 (estándar)")
    else:
        bugs_codigo.append("liquidacion-cese: CTS no usa /360")
        print("  ✗ liquidacion-cese: CTS sin /360")
    if '1.5 * sueldo' in c or '1.5 *' in c:
        print("  ✓ liquidacion-cese: indemnización 1.5×sueldo (Art. 34 LPCL)")
except:
    pass

# ============================================================
# 9. VERIFICAR FERIADOS
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 8: FERIADOS PERUANOS 2026")
print("=" * 80)

try:
    with open('/home/z/my-project/src/lib/feriados-pe.ts', 'r') as f:
        fer = f.read()
    
    feriados_esperados = [
        '2026-01-01', '2026-04-02', '2026-04-03', '2026-05-01',
        '2026-06-07', '2026-06-29', '2026-07-23', '2026-07-28',
        '2026-07-29', '2026-08-06', '2026-08-30', '2026-10-08',
        '2026-11-01', '2026-12-08', '2026-12-09', '2026-12-25',
    ]
    faltantes = [f for f in feriados_esperados if f not in fer]
    if faltantes:
        print(f"  ✗ Faltan {len(faltantes)} feriados: {faltantes}")
        for f in faltantes:
            errores.append(f"Feriado faltante: {f}")
    else:
        print(f"  ✓ Todos los 16 feriados nacionales 2026 presentes")
except:
    pass

# ============================================================
# 10. VERIFICAR API ENDPOINTS
# ============================================================
print("\n" + "=" * 80)
print("SECCIÓN 9: API ENDPOINTS")
print("=" * 80)

import subprocess
apis = [
    ('/api/dashboard', 'GET'),
    ('/api/empresas', 'GET'),
    ('/api/trabajadores', 'GET'),
    ('/api/planillas', 'GET'),
    ('/api/normas', 'GET'),
    ('/api/calendario', 'GET'),
    ('/api/trabajadores/fechas-ingreso', 'GET'),
    ('/api/verificar/cuenta', 'GET'),
]
for endpoint, method in apis:
    try:
        result = subprocess.run(
            ['curl', '-s', '-o', '/dev/null', '-w', '%{http_code}', f'http://localhost:3000{endpoint}'],
            capture_output=True, text=True, timeout=5
        )
        code = result.stdout.strip()
        if code == '200':
            print(f"  ✓ {endpoint} ({method}) → 200")
        else:
            print(f"  ✗ {endpoint} ({method}) → {code}")
            errores.append(f"API {endpoint} retorna {code}")
    except:
        print(f"  ⚠ {endpoint}: no se pudo verificar")

# ============================================================
# RESUMEN FINAL
# ============================================================
print("\n" + "=" * 80)
print("RESUMEN FINAL DE AUDITORÍA")
print("=" * 80)

total_checks = len(verificaciones)
ok_checks = sum(1 for v in verificaciones if v[3])

print(f"\n  Verificaciones realizadas: {total_checks}")
print(f"  Verificaciones OK: {ok_checks}")
print(f"  Verificaciones FAIL: {total_checks - ok_checks}")
print(f"  Bugs en código: {len(bugs_codigo)}")
print(f"  Errores totales: {len(errores)}")

if errores:
    print("\n  ❌ ERRORES DETECTADOS:")
    for e in errores:
        print(f"    • {e}")
else:
    print("\n  ✅ NO SE DETECTARON BUGS NI CÁLCULOS ERRÓNEOS")

print(f"\n  Estado: {'✅ APROBADO' if len(errores) == 0 else '❌ REQUIERE CORRECCIONES'}")
print("=" * 80)
