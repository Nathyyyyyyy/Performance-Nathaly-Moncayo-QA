import http from 'k6/http';
import { check } from 'k6';
import { SharedArray } from 'k6/data';
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

// --- CONFIGURACIÓN ---
const CSV_FILE = __ENV.CSV_FILE || 'data/users_valid.csv';
const TARGET_TPS = Number(__ENV.TPS) || 20;
const DURATION = __ENV.DURATION || '1m';
const PRE_VUS = Number(__ENV.VUS) || 50;
const MAX_VUS = Number(__ENV.MAX_VUS) || 100;

// Carga robusta del CSV
const users = new SharedArray('users', () => {
  try {
    const csv = open(CSV_FILE);
    const lines = csv.trim().split(/\r?\n/);
    if (lines.length === 0) throw new Error("CSV vacío");

    // Detección automática de cabecera
    if (lines[0].toLowerCase().includes('user')) {
      lines.shift(); 
    }
    
    return lines
      .map((line) => line.split(','))
      .filter((cols) => cols.length >= 2)
      .map((cols) => ({
        user: cols[0].trim().replace(/^\uFEFF/, ''), 
        passwd: cols[1].trim()
      }))
      .filter((r) => r.user && r.passwd);
  } catch (error) {
    return [{ user: 'donero', passwd: 'ewedon' }];
  }
});

export const options = {
  scenarios: {
    login: {
      executor: 'constant-arrival-rate',
      rate: TARGET_TPS,
      timeUnit: '1s',
      duration: DURATION,
      preAllocatedVUs: PRE_VUS,
      maxVUs: MAX_VUS,
      gracefulStop: '5s',
    },
  },
  thresholds: {
    'http_req_failed{scenario:login}': ['rate<0.01'], 
    'http_req_duration{scenario:login}': ['p(95)<1500'],
  },
};

export default function () {
  const u = users[Math.floor(Math.random() * users.length)];

  const payload = JSON.stringify({ username: u.user, password: u.passwd });
  const params = {
    headers: { 'Content-Type': 'application/json' },
    timeout: '60s',
    tags: { scenario: 'login' },
  };

  const res = http.post('https://fakestoreapi.com/auth/login', payload, params);

  check(res, {
    'status is 200 or 201': (r) => r.status === 200 || r.status === 201,
    'token present': (r) => (r.status === 200 || r.status === 201) && !!r.json('token'),
    'responded <= 1.5s': (r) => r.timings.duration <= 1500,
  });
}

export function handleSummary(data) {
  return {
    'summary.json': JSON.stringify(data, null, 2),
    'summary.html': htmlReport(data),
  };
}