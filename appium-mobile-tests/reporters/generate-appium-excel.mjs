import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPORTS_DIR = path.resolve(__dirname, '..', 'reports');

export async function generateAppiumExcelReport({ mobileCases, results, executionLog, environmentNote }) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const outPath = path.join(REPORTS_DIR, `Farm2Fork_Appium_Mobile_Report_${stamp}.xlsx`);

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Farm2Fork Appium Android QA';

  const evaluated = mobileCases.map((tc) => {
    const r = results[tc.automationKey];
    return {
      ...tc,
      status: r?.status || 'SKIPPED_NO_DEVICE',
      actual: r?.actual || environmentNote,
      durationMs: r?.durationMs ?? 0,
    };
  });

  const passCount = evaluated.filter((c) => c.status === 'PASS').length;
  const failCount = evaluated.filter((c) => c.status === 'FAIL').length;
  const skipCount = evaluated.length - passCount - failCount;

  const s1 = wb.addWorksheet('Appium Mobile Summary');
  s1.columns = [{ width: 34 }, { width: 22 }, { width: 55 }];
  s1.addRow(['Farm2Fork Android Appium E2E Test Report']).font = { bold: true, size: 15, color: { argb: 'FF312E81' } };
  s1.addRow(['Target Package', 'in.farm2fork.app', 'MainActivity (Standalone APK)']);
  s1.addRow(['Execution Status', passCount === evaluated.length ? 'ALL_PASSED' : failCount > 0 ? 'FAILED' : 'PENDING_ANDROID_DEVICE', environmentNote]);
  s1.addRow(['Total Mobile Test Cases', evaluated.length, `Passed: ${passCount} | Failed: ${failCount} | Pending Device/Emulator: ${skipCount}`]);

  const s2 = wb.addWorksheet('Appium Test Cases');
  s2.columns = [
    { width: 10 },
    { width: 34 },
    { width: 14 },
    { width: 42 },
    { width: 36 },
    { width: 48 },
    { width: 20 },
    { width: 12 },
  ];
  const hdr = s2.addRow(['TC ID', 'Screen', 'Role', 'Mobile Scenario Title', 'Expected Behavior', 'Actual Output / Environment', 'Status', 'Time (ms)']);
  hdr.eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF312E81' } };
  });

  evaluated.forEach((c) => {
    s2.addRow([c.id, c.screen, c.role, c.title, c.expected, c.actual, c.status, c.durationMs]);
  });

  const s3 = wb.addWorksheet('Appium Execution Trace');
  s3.columns = [{ width: 45 }, { width: 14 }, { width: 12 }, { width: 60 }];
  s3.addRow(['Step', 'Status', 'Time (ms)', 'Detail']);
  executionLog.forEach((l) => s3.addRow([l.step, l.status, l.ms, l.detail]));

  await wb.xlsx.writeFile(outPath);
  return { outPath, passCount, failCount, skipCount, total: evaluated.length };
}
