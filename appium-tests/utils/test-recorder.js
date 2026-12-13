export class MobileTestRecorder {
  constructor() {
    this.results = {};
  }

  async run(id, fn, remarks = '') {
    const t0 = performance.now();
    try {
      const actual = await fn();
      this.results[id] = {
        status: 'PASS',
        actualResult: actual || 'Verified on Android device/emulator',
        executionTime: Math.round(performance.now() - t0),
        remarks,
      };
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.results[id] = {
        status: 'FAIL',
        actualResult: msg,
        executionTime: Math.round(performance.now() - t0),
        remarks: remarks || 'Mobile Appium assertion failed',
      };
      console.error(`  [FAIL] ${id}: ${msg}`);
      return false;
    }
  }

  skip(id, reason) {
    this.results[id] = {
      status: 'SKIPPED',
      actualResult: reason,
      executionTime: 0,
      remarks: reason,
    };
  }
}
