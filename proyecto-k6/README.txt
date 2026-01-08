================================================================================
PRUEBA DE CARGA - SERVICIO DE LOGIN CON K6
Documentacion Tecnica - Version 1.0
================================================================================

DESCRIPCION GENERAL
==================

Este proyecto implementa una prueba de carga del endpoint de autenticacion 
(/auth/login) utilizando K6, herramienta de testing de rendimiento de Grafana.

Objetivo: Validar que el servicio cumple con los requisitos de rendimiento bajo 
una carga de al menos 20 transacciones por segundo (TPS).


REQUISITOS DEL EJERCICIO
========================

Criterios de aceptacion que debe cumplir la prueba:

1. Tasa de transacciones: Alcanzar y mantener 20 TPS
2. Tiempo de respuesta: Percentil 95 < 1.5 segundos
3. Tasa de error: Menor al 3% del total de peticiones
4. Parametrizacion: Credenciales cargadas desde CSV


TECNOLOGIAS REQUERIDAS
=====================

K6:             v0.49.0 o superior (motor de prueba)
Sistema:        Windows 10/11
Node.js:        v16+ (opcional, solo para analizar reportes)


INSTALACION DE K6 EN WINDOWS
============================

Opcion 1 - Winget:
  winget install --id Grafana.k6

Opcion 2 - Chocolatey:
  choco install k6

Verificacion:
  k6 version


ESTRUCTURA DEL PROYECTO
=======================

proyecto-k6/
  |
  +-- login_test.js              Script de prueba (K6)
  +-- README.md                  Documentacion Markdown
  +-- README.txt                 Documentacion texto plano
  +-- conclusiones.txt           Template para resultados
  |
  +-- data/
      |
      +-- users_valid.csv        Credenciales verificadas


FORMATO DEL ARCHIVO CSV
=======================

user,passwd
donero,ewedon
kevinryan,kev02937@
johnd,m38rmF$
derek,jklg*_56
mor_2314,83r5^_

Columnas obligatorias:
  - user: Nombre de usuario
  - passwd: Contrasena del usuario


EJECUCION DE LA PRUEBA
======================

Ejecucion basica (usa users_valid.csv por defecto):

  k6 run login_test.js


Ejecucion con CSV especifico:

  k6 run -e CSV_FILE=data/users.csv login_test.js


Ejecucion con parametros personalizados:

  Cambiar TPS y duracion:
    k6 run -e TPS=25 -e DURATION=2m login_test.js

  Cambiar usuarios virtuales:
    k6 run -e VUS=100 -e MAX_VUS=200 login_test.js

  Combinacion de parametros:
    k6 run -e CSV_FILE=data/users_valid.csv -e TPS=30 -e DURATION=3m -e VUS=75 login_test.js


VARIABLES DE ENTORNO CONFIGURABLES
==================================

CSV_FILE      (default: data/users_valid.csv)
TPS           (default: 20)
DURATION      (default: 1m)
VUS           (default: 50)
MAX_VUS       (default: 100)


METRICAS EVALUADAS
==================

THRESHOLDS (Criterios de Aceptacion):

1. Latencia p(95):        p(95) < 1500ms
   - Percentil 95 del tiempo de respuesta
   - No puede exceder 1.5 segundos
   - Detecta degradacion bajo carga

2. Tasa de Error HTTP:    rate < 0.03 (3%)
   - Menos del 3% de peticiones pueden fallar
   - Garantiza disponibilidad minima


METRICAS INFORMATIVAS (sin threshold obligatorio):

  - p50 (Mediana del tiempo de respuesta)
  - p90 (Percentil 90 del tiempo de respuesta)
  - p99 (Percentil 99 del tiempo de respuesta)
  - Iteraciones completadas
  - Checks (validaciones de negocio)


ENDPOINT TESTEADO
=================

POST https://fakestoreapi.com/auth/login
Content-Type: application/json

Request:
{
  "username": "<user>",
  "password": "<passwd>"
}

Response (HTTP 200/201):
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}


REPORTES GENERADOS
==================

El script genera automaticamente dos archivos al finalizar:

1. summary.json
   - Datos completos en formato JSON
   - Apto para procesamiento automatizado
   - Contiene todas las metricas y timings

2. summary.html
   - Reporte interactivo con graficos
   - Estadisticas visuales por metrica
   - Navegable en navegador web


VALIDACIONES IMPLEMENTADAS (CHECKS)
===================================

Se ejecutan tres validaciones en cada peticion:

1. Status Aceptado
  - Verifica que respuesta sea HTTP 200 o 201 (exitoso)

2. Token Presente
  - Si status 200/201, valida presencia de token valido

3. Latencia Bajo Umbral
  - Confirma que tiempo de respuesta < 1.5 segundos

Nota: Las validaciones se registran en reportes pero no fuerzan fallo del test.


EJEMPLO DE EJECUCION
====================

$ k6 run login_test.js

     execution: local
        script: login_test.js
        output: -

     scenarios: (100.00%) 1 scenario, 100 max VUs, 1m0s max duration
              * login: 20.00 iterations/s for 1m0s

running (1m00.0s), 000/050 VUs, 1193 complete and 0 interrupted iterations
login [====================] 000/050 VUs  1m0s  20.00 iters/s

     checks...........: 100% 3579 out of 3579
     http_req_duration.: avg=201ms, p(90)=340ms, p(95)=410ms, p(99)=650ms
     http_req_failed....: 0% 0 out of 1193
     http_reqs........: 1193 19.88/s
     iterations.......: 1193 19.88/s

INFO[0060] [k6-reporter] Generating HTML summary report


NOTAS IMPORTANTES
=================

1. Rate Limiting
   El endpoint puede aplicar rate limiting a tasas muy altas.
   Si observa muchos errores 429, reduzca el valor de TPS.

2. Credenciales Validas
   users_valid.csv contiene solo credenciales verificadas.
   Para pruebas con multiples usuarios, consulte con propietario del servicio.

3. Duracion Minima
   Se recomienda ejecutar al menos 1 minuto para estadisticas significativas.

4. Conexion de Red
   Requiere acceso a https://fakestoreapi.com
   Si ejecuta desde red corporativa, puede necesitar configuracion de proxy.


REPRODUCIBILIDAD
=================

Para reproducir exactamente los resultados:

1. Clone el repositorio
2. Instale K6 v0.49.0 o superior
3. Ejecute:
   cd proyecto-k6
   k6 run -e CSV_FILE=data/users_valid.csv login_test.js

4. Los reportes se generaran en el mismo directorio


REFERENCIAS
===========

Documentacion oficial de K6:  https://k6.io/docs
API HTTP de K6:              https://k6.io/docs/javascript-api/k6-http
Reporteria K6:               https://k6.io/docs/results-output/web-dashboard


INFORMACION DEL DOCUMENTO
=========================

Elaborado por: Nathaly Moncayo
Fecha de Elaboracion: Enero 2026


HISTORIAL DE VERSIONES
=======================

v1.0 - Enero 2026
  - Script inicial con thresholds de latencia y error HTTP
  - CSV por defecto: users_valid.csv
  - Graceful stop: 0s para ejecucion estricta de 1 minuto
  - Generacion de reportes JSON y HTML

================================================================================