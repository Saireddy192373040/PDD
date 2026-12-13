export class TestRecorder {
  constructor() {
    this.results = {};
  }

  async run(id, fn, remarks = '') {
    const t0 = performance.now();
    try {
      const actual = await fn();
      const ms = Math.round(performance.now() - t0);
      this.results[id] = {
        status: 'PASS',
        actualResult: actual || 'Verified successfully',
        executionTime: ms,
        remarks,
      };
      return true;
    } catch (err) {
      const ms = Math.round(performance.now() - t0);
      const msg = err instanceof Error ? err.message : String(err);
      this.results[id] = {
        status: 'FAIL',
        actualResult: msg,
        executionTime: ms,
        remarks: remarks || 'Assertion failed during automated WebDriver run',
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
