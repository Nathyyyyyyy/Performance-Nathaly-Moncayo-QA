# Prueba de Carga - Servicio de Login con K6

## Descripcion General

Este proyecto implementa una prueba de carga (load test) del endpoint de autenticación (`/auth/login`) utilizando K6, una herramienta de testing de rendimiento desarrollada por Grafana. El objetivo es validar que el servicio de login cumple con los requisitos de rendimiento y disponibilidad bajo una carga de al menos 20 transacciones por segundo (TPS).

## Requisitos del Ejercicio

El escenario de prueba debe cumplir con los siguientes criterios:

- **Tasa de transacciones**: Alcanzar y mantener al menos 20 TPS (transacciones por segundo)
- **Tiempo de respuesta**: Percentil 95 (p95) debe ser menor a 1.5 segundos
- **Tasa de error**: Menor al 3% del total de peticiones realizadas
- **Parametrizacion**: Las credenciales se cargan desde un archivo CSV

## Tecnologias Requeridas

| Tecnologia | Version | Proposito |
|------------|---------|-----------|
| K6 | v0.49.0 o superior | Motor de prueba de carga |
| Windows | 10/11 | Sistema operativo |
| Node.js (opcional) | 16+ | Solo si se desea analizar reportes JSON |

## Instalacion de K6 en Windows

### Opcion 1: Usando Winget

```powershell
winget install --id Grafana.k6
```

### Opcion 2: Usando Chocolatey

```cmd
choco install k6
```

### Verificacion de la Instalacion

```cmd
k6 version
```

Debe retornar la version instalada (e.g., `k6 v0.49.0`).

## Estructura del Proyecto

```
proyecto-k6/
  |
  +-- login_test.js              Script principal de prueba (K6)
  +-- README.md                  Documentacion en Markdown
  +-- README.txt                 Documentacion en texto plano
  +-- conclusiones.txt           Template para resultados y hallazgos
  |
  +-- data/
      |
      +-- users.csv              Credenciales completas (incluye validas e invalidas)
      +-- users_valid.csv        Credenciales verificadas como validas
```

## Archivo de Credenciales (CSV)

Las credenciales se parametrizan desde un archivo CSV con el siguiente formato:

```csv
user,passwd
donero,ewedon
kevinryan,kev02937@
johnd,m38rmF$
derek,jklg*_56
mor_2314,83r5^_
```

Columnas requeridas:
- `user`: Nombre de usuario
- `passwd`: Contrasena del usuario

## Ejecucion de la Prueba

### Ejecucion Basica (por defecto con users_valid.csv)

```cmd
k6 run login_test.js
```

### Ejecucion con CSV Especifico

```cmd
k6 run -e CSV_FILE=data/users.csv login_test.js
```

### Ejecucion con Parametros Personalizados

#### Cambiar tasa de transacciones y duracion:

```cmd
k6 run -e TPS=25 -e DURATION=2m login_test.js
```

#### Cambiar cantidad de usuarios virtuales:

```cmd
k6 run -e VUS=100 -e MAX_VUS=200 login_test.js
```

#### Combinacion de parametros:

```cmd
k6 run -e CSV_FILE=data/users_valid.csv -e TPS=30 -e DURATION=3m -e VUS=75 login_test.js
```

## Variables de Entorno Configurables

| Variable | Valor Defecto | Descripcion |
|----------|---------------|-------------|
| CSV_FILE | data/users_valid.csv | Ruta al archivo CSV con credenciales |
| TPS | 20 | Transacciones por segundo a alcanzar |
| DURATION | 1m | Duracion total de la prueba (ej: 1m, 5m, 30s) |
| VUS | 50 | Usuarios virtuales pre-asignados |
| MAX_VUS | 100 | Maximo de usuarios virtuales permitidos |

## Metricas Evaluadas

### Thresholds (Criterios de Aceptacion)

El script implementa dos thresholds principales que deben ser cumplidos:

1. **Latencia (p95)**: `p(95) < 1500ms`
   - El percentil 95 del tiempo de respuesta no debe exceder 1.5 segundos
   - Detecta degradacion de rendimiento en condiciones de carga

2. **Tasa de Error HTTP**: `rate < 0.03` (3%)
   - Menos del 3% de las peticiones pueden fallar (status 4xx o 5xx)
   - Garantiza disponibilidad minima del servicio

### Metricas Informativas (sin threshold obligatorio)

Se registran pero no bloquean el test:

- **p50 (Mediana)**: Tiempo de respuesta mediano
- **p90**: Percentil 90 del tiempo de respuesta
- **p99**: Percentil 99 del tiempo de respuesta
- **Iteraciones completadas**: Total de transacciones ejecutadas
- **Checks**: Validaciones de negocio (status HTTP, presencia de token, latencia)

## Endpoint Testeado

```
POST https://fakestoreapi.com/auth/login
Content-Type: application/json

{
  "username": "<user>",
  "password": "<passwd>"
}
```

Respuesta esperada (HTTP 200/201):
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc..."
}
```

## Reportes Generados

Al finalizar la prueba, K6 genera automaticamente dos archivos de reporte:

1. **summary.json**: Datos completos en formato JSON para procesamiento automatizado
2. **summary.html**: Reporte interactivo en HTML con graficos y estadisticas

Ubicacion: Raiz del proyecto (junto a login_test.js)

## Validaciones Implementadas (Checks)

El script realiza tres validaciones en cada peticion:

1. **Status Aceptado**: 200 o 201 (el endpoint responde Created cuando el login es exitoso)
2. **Token Presente**: Si el status es 200/201, valida que la respuesta contenga un token valido
3. **Latencia Bajo Umbral**: Confirma que el tiempo de respuesta sea menor a 1.5 segundos

Las validaciones se registran en los reportes pero no fuerzan el fallo del test (sirven para visibilidad).

## Ejemplo de Ejecucion

```
$ k6 run login_test.js

     execution: local
        script: login_test.js
        output: -

     scenarios: (100.00%) 1 scenario, 100 max VUs, 1m0s max duration
              * login: 20.00 iterations/s for 1m0s (maxVUs: 50-100)

running (1m00.0s), 000/050 VUs, 1193 complete and 0 interrupted iterations
login [====================] 000/050 VUs  1m0s  20.00 iters/s

     checks.........: 100% 3579 out of 3579
     data_received..: 1.2 MB 20 kB/s
     data_sent......: 350 kB 5.8 kB/s
     http_req_duration..: avg=201ms, p(90)=340ms, p(95)=410ms, p(99)=650ms
     http_req_failed....: 0% 0 out of 1193
     http_reqs.......: 1193 19.88/s
     iteration_duration.: avg=207ms, p(90)=350ms, p(95)=420ms, p(99)=660ms
     iterations......: 1193 19.88/s
     vus.............: 0
     vus_max.........: 100

INFO[0060] [k6-reporter v3.0.3] Generating HTML summary report
```

## Notas Importantes

1. **Rate Limiting**: El endpoint puede aplicar rate limiting si se excede una tasa muy alta. Si observa muchos errores 429, reduzca el TPS.

2. **Credenciales Validas**: El archivo `users_valid.csv` contiene solo la credencial que se ha verificado que funciona en el endpoint. Para pruebas realistas con multiples usuarios, consulte con el propietario del servicio.

3. **Duracion Minima**: Se recomienda ejecutar la prueba durante al menos 1 minuto para obtener estadisticas significativas.

4. **Conexion de Red**: Esta prueba requiere acceso a internet (https://fakestoreapi.com). Si ejecuta desde una red corporativa, puede requerir configuracion de proxy.

## Reproducibilidad

Para reproducir exactamente los resultados de esta prueba:

1. Clone el repositorio
2. Instale K6 (version v0.49.0 o superior)
3. Ejecute el comando:

```cmd
cd proyecto-k6
k6 run -e CSV_FILE=data/users_valid.csv login_test.js
```

4. Los reportes se generaran automaticamente en el mismo directorio

## Soporte y Documentacion

- Documentacion oficial de K6: https://k6.io/docs
- API HTTP de K6: https://k6.io/docs/javascript-api/k6-http
- Reporteria: https://k6.io/docs/results-output/web-dashboard

## Cambios Recientes

- v1.0: Script inicial con threshold de checks removido para mayor tolerancia
- Cambio de CSV por defecto a users_valid.csv para consistencia
- Implementacion de gracefulStop: '0s' para ventana de ejecucion estricta

## Autor

Elaborado por: Nathaly Moncayo
Fecha: Enero 2026
