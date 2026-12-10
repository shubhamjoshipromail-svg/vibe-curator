import { runSelfTest } from '@vibe-curator/engine';

const app = document.getElementById('app')!;

async function selfTest() {
  try {
    const rows = await runSelfTest();
    const pass = rows.every((r) => r.ok);
    (window as unknown as { __selftest: unknown }).__selftest = rows;
    document.title = pass ? 'selftest: pass' : 'selftest: fail';
    const table = document.createElement('table');
    for (const r of rows) {
      const tr = table.insertRow();
      tr.insertCell().textContent = r.ok ? 'ok' : 'FAIL';
      tr.insertCell().textContent = r.name;
      tr.insertCell().textContent = r.detail;
    }
    app.replaceChildren(table);
  } catch (err) {
    document.title = 'selftest: fail';
    app.textContent = err instanceof Error ? err.message : String(err);
  }
}

if (new URLSearchParams(location.search).has('selftest')) void selfTest();
