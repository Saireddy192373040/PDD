#!/usr/bin/env python3
"""
Farm2Fork Excel Report Generator using openpyxl.
Generates professional Excel workbooks for Selenium, Appium, and K6 Load tests.
"""

import argparse
import json
from collections import defaultdict
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT_DIR = Path(__file__).resolve().parent.parent

HEADER_FILL = PatternFill("solid", fgColor="312E81")
SUBHEADER_FILL = PatternFill("solid", fgColor="4338CA")
ALT_ROW_FILL = PatternFill("solid", fgColor="F8FAFC")
PASS_FILL = PatternFill("solid", fgColor="D1FAE5")
FAIL_FILL = PatternFill("solid", fgColor="FEE2E2")
SKIP_FILL = PatternFill("solid", fgColor="FEF3C7")
NOT_EXEC_FILL = PatternFill("solid", fgColor="E2E8F0")

HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
TITLE_FONT = Font(bold=True, color="312E81", size=15)
BOLD_FONT = Font(bold=True, size=11)
PASS_FONT = Font(bold=True, color="065F46")
FAIL_FONT = Font(bold=True, color="991B1B")
SKIP_FONT = Font(bold=True, color="92400E")
NOT_EXEC_FONT = Font(bold=True, color="334155")

THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)


def style_header(ws, row_idx=1, fill=HEADER_FILL):
    ws.row_dimensions[row_idx].height = 24
    for cell in ws[row_idx]:
        cell.font = HEADER_FONT
        cell.fill = fill
        cell.alignment = Alignment(vertical="center", horizontal="left", wrap_text=True)
        cell.border = THIN_BORDER


def apply_status_style(cell, status: str):
    s = str(status or "").upper()
    if s == "PASS":
        cell.fill = PASS_FILL
        cell.font = PASS_FONT
    elif s == "FAIL":
        cell.fill = FAIL_FILL
        cell.font = FAIL_FONT
    elif s == "SKIPPED":
        cell.fill = SKIP_FILL
        cell.font = SKIP_FONT
    else:
        cell.fill = NOT_EXEC_FILL
        cell.font = NOT_EXEC_FONT


def add_status_conditional_formatting(ws, col_letter: str, start_row: int, end_row: int):
    if end_row < start_row:
        return
    rng = f"{col_letter}{start_row}:{col_letter}{end_row}"
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"PASS"'], fill=PASS_FILL, font=PASS_FONT))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"FAIL"'], fill=FAIL_FILL, font=FAIL_FONT))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"SKIPPED"'], fill=SKIP_FILL, font=SKIP_FONT))
    ws.conditional_formatting.add(rng, CellIsRule(operator="equal", formula=['"NOT EXECUTED"'], fill=NOT_EXEC_FILL, font=NOT_EXEC_FONT))


def set_column_widths(ws, widths: list[int]):
    for idx, w in enumerate(widths, start=1):
        ws.column_dimensions[get_column_letter(idx)].width = w


def calc_pct(part: int, total: int) -> str:
    return f"{(part / total * 100):.1f}%" if total > 0 else "0.0%"


def build_selenium_report():
    json_path = ROOT_DIR / "selenium-tests" / "reports" / "selenium-results.json"
    out_path = ROOT_DIR / "selenium-tests" / "reports" / "selenium-test-report.xlsx"
    if not json_path.exists():
        print(f"Skipping Selenium Excel generation: {json_path} not found")
        return False

    data = json.loads(json_path.read_text(encoding="utf-8"))
    summary = data.get("summary", {})
    cases = data.get("testCases", [])

    total = len(cases)
    passed = sum(1 for c in cases if c.get("status") == "PASS")
    failed = sum(1 for c in cases if c.get("status") == "FAIL")
    skipped = sum(1 for c in cases if c.get("status") == "SKIPPED")
    not_exec = sum(1 for c in cases if c.get("status") == "NOT EXECUTED")

    wb = Workbook()

    # 1. Test Summary
    s1 = wb.active
    s1.title = "Test Summary"
    s1.append(["Farm2Fork — Selenium Web E2E Test Summary"])
    s1["A1"].font = TITLE_FONT
    s1.append(["Generated At", summary.get("executedAt", ""), "Framework", summary.get("framework", "React 19 + Vite")])
    s1.append(["Browser", summary.get("browser", ""), "Base URL", summary.get("baseUrl", "")])
    s1.append([])
    s1.append(["Metric", "Count", "Percentage", "Status"])
    style_header(s1, row_idx=5)
    summary_rows = [
        ("Total Test Cases", total, "100.0%", "PASS" if total >= 300 else "FAIL"),
        ("Passed (PASS)", passed, calc_pct(passed, total), "PASS" if passed > 0 else "SKIPPED"),
        ("Failed (FAIL)", failed, calc_pct(failed, total), "FAIL" if failed > 0 else "PASS"),
        ("Skipped (SKIPPED)", skipped, calc_pct(skipped, total), "SKIPPED" if skipped > 0 else "PASS"),
        ("Not Executed (NOT EXECUTED)", not_exec, calc_pct(not_exec, total), "NOT EXECUTED" if not_exec > 0 else "PASS"),
        ("Total Execution Time (s)", summary.get("totalDurationSec", 0), "-", "PASS"),
    ]
    for metric, cnt, pct, st in summary_rows:
        s1.append([metric, cnt, pct, st])
        apply_status_style(s1.cell(s1.max_row, 4), st)
    set_column_widths(s1, [32, 22, 18, 28])
    s1.freeze_panes = "A6"

    # 2. Test Case Details
    s2 = wb.create_sheet("Test Case Details")
    headers = [
        "Test Case ID",
        "Test Name",
        "Test Description",
        "Test Module",
        "Preconditions",
        "Test Steps",
        "Expected Result",
        "Actual Result",
        "Status",
        "Priority",
        "Severity",
        "Execution Time",
        "Remarks",
    ]
    s2.append(headers)
    style_header(s2, row_idx=1)
    for idx, c in enumerate(cases, start=2):
        s2.append([
            c.get("testCaseId", ""),
            c.get("testName", ""),
            c.get("testDescription", ""),
            c.get("testModule", ""),
            c.get("preconditions", ""),
            c.get("testSteps", ""),
            c.get("expectedResult", ""),
            c.get("actualResult", ""),
            c.get("status", "NOT EXECUTED"),
            c.get("priority", ""),
            c.get("severity", ""),
            f"{c.get('executionTime', 0)} ms",
            c.get("remarks", ""),
        ])
        for cell in s2[idx]:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = THIN_BORDER
            if idx % 2 == 0:
                cell.fill = ALT_ROW_FILL
        apply_status_style(s2.cell(idx, 9), c.get("status", "NOT EXECUTED"))
    s2.auto_filter.ref = f"A1:M{max(1, s2.max_row)}"
    s2.freeze_panes = "A2"
    add_status_conditional_formatting(s2, "I", 2, s2.max_row)
    set_column_widths(s2, [14, 30, 40, 24, 24, 34, 34, 38, 15, 14, 12, 16, 28])

    # 3. Module-wise Results
    s3 = wb.create_sheet("Module-wise Results")
    s3.append(["Test Module", "Total", "Passed", "Failed", "Skipped", "Not Executed", "Pass %", "Fail %", "Skipped %"])
    style_header(s3, row_idx=1, fill=SUBHEADER_FILL)
    by_mod = defaultdict(list)
    for c in cases:
        by_mod[c.get("testModule", "General")].append(c)
    for mod, grp in by_mod.items():
        m_tot = len(grp)
        m_p = sum(1 for x in grp if x.get("status") == "PASS")
        m_f = sum(1 for x in grp if x.get("status") == "FAIL")
        m_s = sum(1 for x in grp if x.get("status") == "SKIPPED")
        m_n = sum(1 for x in grp if x.get("status") == "NOT EXECUTED")
        s3.append([mod, m_tot, m_p, m_f, m_s, m_n, calc_pct(m_p, m_tot), calc_pct(m_f, m_tot), calc_pct(m_s, m_tot)])
    s3.auto_filter.ref = f"A1:I{max(1, s3.max_row)}"
    s3.freeze_panes = "A2"
    set_column_widths(s3, [30, 10, 10, 10, 10, 14, 12, 12, 12])

    # 4. Failed Tests
    s4 = wb.create_sheet("Failed Tests")
    s4.append(["Test Case ID", "Test Name", "Test Module", "Priority", "Severity", "Expected Result", "Actual Result", "Remarks"])
    style_header(s4, row_idx=1, fill=PatternFill("solid", fgColor="991B1B"))
    failed_cases = [c for c in cases if c.get("status") == "FAIL"]
    if not failed_cases:
        s4.append(["-", "No failed test cases in this run", "-", "-", "-", "-", "-", "All executed assertions passed"])
    else:
        for c in failed_cases:
            s4.append([
                c.get("testCaseId", ""),
                c.get("testName", ""),
                c.get("testModule", ""),
                c.get("priority", ""),
                c.get("severity", ""),
                c.get("expectedResult", ""),
                c.get("actualResult", ""),
                c.get("remarks", ""),
            ])
    s4.auto_filter.ref = f"A1:H{max(1, s4.max_row)}"
    s4.freeze_panes = "A2"
    set_column_widths(s4, [14, 32, 24, 14, 12, 34, 44, 30])

    # 5. Execution Metrics
    s5 = wb.create_sheet("Execution Metrics")
    s5.append(["Metric", "Value", "Unit / Notes"])
    style_header(s5, row_idx=1)
    durations = [int(c.get("executionTime", 0)) for c in cases if c.get("status") in ("PASS", "FAIL")]
    avg_ms = round(sum(durations) / len(durations), 2) if durations else 0
    max_ms = max(durations) if durations else 0
    min_ms = min(durations) if durations else 0
    metrics_rows = [
        ("Total Suite Duration", summary.get("totalDurationSec", 0), "seconds"),
        ("Executed Test Cases", len(durations), "tests"),
        ("Average Test Duration", avg_ms, "ms"),
        ("Fastest Test Duration", min_ms, "ms"),
        ("Slowest Test Duration", max_ms, "ms"),
        ("Pass Percentage", calc_pct(passed, total), f"{passed}/{total}"),
        ("Fail Percentage", calc_pct(failed, total), f"{failed}/{total}"),
        ("Skipped Percentage", calc_pct(skipped, total), f"{skipped}/{total}"),
    ]
    for row in metrics_rows:
        s5.append(list(row))
    s5.freeze_panes = "A2"
    set_column_widths(s5, [30, 20, 30])

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)
    print(f"Generated: {out_path}")
    return True


def build_appium_report():
    json_path = ROOT_DIR / "appium-tests" / "reports" / "appium-results.json"
    out_path = ROOT_DIR / "appium-tests" / "reports" / "appium-test-report.xlsx"
    if not json_path.exists():
        print(f"Skipping Appium Excel generation: {json_path} not found")
        return False

    data = json.loads(json_path.read_text(encoding="utf-8"))
    summary = data.get("summary", {})
    cases = data.get("testCases", [])

    total = len(cases)
    passed = sum(1 for c in cases if c.get("status") == "PASS")
    failed = sum(1 for c in cases if c.get("status") == "FAIL")
    skipped = sum(1 for c in cases if c.get("status") == "SKIPPED")
    not_exec = sum(1 for c in cases if c.get("status") == "NOT EXECUTED")

    wb = Workbook()

    # 1. Test Summary
    s1 = wb.active
    s1.title = "Test Summary"
    s1.append(["Farm2Fork — Appium Mobile E2E Test Summary"])
    s1["A1"].font = TITLE_FONT
    s1.append(["Framework", summary.get("framework", ""), "Platform", summary.get("platform", "")])
    s1.append(["App ID", summary.get("appId", ""), "Device", summary.get("deviceName", "")])
    s1.append(["Environment Note", summary.get("environmentNote", "")])
    s1.append([])
    s1.append(["Metric", "Count", "Percentage", "Status"])
    style_header(s1, row_idx=6)
    for metric, cnt, pct, st in [
        ("Total Mobile Test Cases", total, "100.0%", "PASS" if total >= 300 else "FAIL"),
        ("Passed (PASS)", passed, calc_pct(passed, total), "PASS" if passed > 0 else "SKIPPED"),
        ("Failed (FAIL)", failed, calc_pct(failed, total), "FAIL" if failed > 0 else "PASS"),
        ("Skipped (SKIPPED)", skipped, calc_pct(skipped, total), "SKIPPED" if skipped > 0 else "PASS"),
        ("Not Executed (NOT EXECUTED)", not_exec, calc_pct(not_exec, total), "NOT EXECUTED" if not_exec > 0 else "PASS"),
    ]:
        s1.append([metric, cnt, pct, st])
        apply_status_style(s1.cell(s1.max_row, 4), st)
    set_column_widths(s1, [34, 24, 18, 42])
    s1.freeze_panes = "A7"

    # 2. Test Case Details
    s2 = wb.create_sheet("Test Case Details")
    headers = [
        "Test Case ID",
        "Test Name",
        "Module",
        "Description",
        "Preconditions",
        "Test Steps",
        "Expected Result",
        "Actual Result",
        "Status",
        "Priority",
        "Execution Time",
        "Remarks",
    ]
    s2.append(headers)
    style_header(s2, row_idx=1)
    for idx, c in enumerate(cases, start=2):
        s2.append([
            c.get("testCaseId", ""),
            c.get("testName", ""),
            c.get("module", ""),
            c.get("description", ""),
            c.get("preconditions", ""),
            c.get("testSteps", ""),
            c.get("expectedResult", ""),
            c.get("actualResult", ""),
            c.get("status", "NOT EXECUTED"),
            c.get("priority", ""),
            f"{c.get('executionTime', 0)} ms",
            c.get("remarks", ""),
        ])
        for cell in s2[idx]:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = THIN_BORDER
            if idx % 2 == 0:
                cell.fill = ALT_ROW_FILL
        apply_status_style(s2.cell(idx, 9), c.get("status", "NOT EXECUTED"))
    s2.auto_filter.ref = f"A1:L{max(1, s2.max_row)}"
    s2.freeze_panes = "A2"
    add_status_conditional_formatting(s2, "I", 2, s2.max_row)
    set_column_widths(s2, [14, 30, 22, 40, 24, 34, 34, 42, 15, 14, 16, 30])

    # 3. Module-wise Results
    s3 = wb.create_sheet("Module-wise Results")
    s3.append(["Module", "Total", "Passed", "Failed", "Skipped", "Not Executed", "Pass %", "Fail %", "Skipped %"])
    style_header(s3, row_idx=1, fill=SUBHEADER_FILL)
    by_mod = defaultdict(list)
    for c in cases:
        by_mod[c.get("module", "General")].append(c)
    for mod, grp in by_mod.items():
        m_tot = len(grp)
        m_p = sum(1 for x in grp if x.get("status") == "PASS")
        m_f = sum(1 for x in grp if x.get("status") == "FAIL")
        m_s = sum(1 for x in grp if x.get("status") == "SKIPPED")
        m_n = sum(1 for x in grp if x.get("status") == "NOT EXECUTED")
        s3.append([mod, m_tot, m_p, m_f, m_s, m_n, calc_pct(m_p, m_tot), calc_pct(m_f, m_tot), calc_pct(m_s, m_tot)])
    s3.auto_filter.ref = f"A1:I{max(1, s3.max_row)}"
    s3.freeze_panes = "A2"
    set_column_widths(s3, [28, 10, 10, 10, 10, 14, 12, 12, 12])

    # 4. Failed Tests
    s4 = wb.create_sheet("Failed Tests")
    s4.append(["Test Case ID", "Test Name", "Module", "Priority", "Expected Result", "Actual Result", "Remarks"])
    style_header(s4, row_idx=1, fill=PatternFill("solid", fgColor="991B1B"))
    failed_cases = [c for c in cases if c.get("status") == "FAIL"]
    if not failed_cases:
        s4.append(["-", "No failed mobile test cases in this run", "-", "-", "-", "-", summary.get("environmentNote", "")])
    else:
        for c in failed_cases:
            s4.append([
                c.get("testCaseId", ""),
                c.get("testName", ""),
                c.get("module", ""),
                c.get("priority", ""),
                c.get("expectedResult", ""),
                c.get("actualResult", ""),
                c.get("remarks", ""),
            ])
    s4.auto_filter.ref = f"A1:G{max(1, s4.max_row)}"
    s4.freeze_panes = "A2"
    set_column_widths(s4, [14, 32, 22, 14, 34, 44, 36])

    # 5. Device Execution Metrics
    s5 = wb.create_sheet("Device Execution Metrics")
    s5.append(["Device / Execution Metric", "Value", "Notes"])
    style_header(s5, row_idx=1)
    durations = [int(c.get("executionTime", 0)) for c in cases if c.get("status") in ("PASS", "FAIL")]
    avg_ms = round(sum(durations) / len(durations), 2) if durations else 0
    for row in [
        ("Target Device / Emulator", summary.get("deviceName", "None"), summary.get("environmentNote", "")),
        ("Application Package", summary.get("appId", "in.farm2fork.app"), summary.get("apkPath", "")),
        ("Total Duration (s)", summary.get("totalDurationSec", 0), "seconds"),
        ("Executed Tests", len(durations), f"Passed={passed}, Failed={failed}, Skipped={skipped}"),
        ("Average Step Latency", avg_ms, "ms"),
        ("Pass %", calc_pct(passed, total), f"{passed}/{total}"),
        ("Fail %", calc_pct(failed, total), f"{failed}/{total}"),
        ("Skipped %", calc_pct(skipped, total), f"{skipped}/{total}"),
    ]:
        s5.append(list(row))
    s5.freeze_panes = "A2"
    set_column_widths(s5, [30, 26, 54])

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)
    print(f"Generated: {out_path}")
    return True


def build_load_report():
    json_path = ROOT_DIR / "load-tests" / "reports" / "load-results.json"
    out_path = ROOT_DIR / "load-tests" / "reports" / "load-test-report.xlsx"
    if not json_path.exists():
        print(f"Skipping Load Excel generation: {json_path} not found")
        return False

    data = json.loads(json_path.read_text(encoding="utf-8"))
    status = data.get("status", "SKIPPED")
    m = data.get("metrics", {})
    codes = data.get("httpStatusCodes", {})
    thresholds = data.get("thresholds", [])

    wb = Workbook()

    # 1. Performance Summary
    s1 = wb.active
    s1.title = "Performance Summary"
    s1.append(["Farm2Fork — K6 Baseline & Load Test Report"])
    s1["A1"].font = TITLE_FONT
    s1.append(["Execution Status", status, "Reason", data.get("reason", "")])
    apply_status_style(s1.cell(2, 2), status)
    s1.append(["Target URL", data.get("targetUrl", "") or "Not Configured", "Executed At", data.get("executedAt", "")])
    s1.append(["Virtual Users", data.get("virtualUsers", 100), "Duration", data.get("duration", "60s")])
    s1.append([])
    s1.append(["Key Metric", "Measured Value", "Status"])
    style_header(s1, row_idx=6)
    summary_metrics = [
        ("Total Requests", m.get("totalRequests", "N/A"), status),
        ("Requests Per Second (RPS)", m.get("rps", "N/A"), status),
        ("Average Response Time (ms)", m.get("avgResponseTimeMs", "N/A"), status),
        ("95th Percentile (ms)", m.get("p95ResponseTimeMs", "N/A"), status),
        ("99th Percentile (ms)", m.get("p99ResponseTimeMs", "N/A"), status),
        ("Failed Requests", m.get("failedRequests", "N/A"), status),
        ("Error Rate (%)", m.get("errorRatePct", "N/A"), status),
    ]
    for name, val, st in summary_metrics:
        s1.append([name, val, st])
        apply_status_style(s1.cell(s1.max_row, 3), st)
    s1.freeze_panes = "A7"
    set_column_widths(s1, [32, 26, 48, 36])

    # 2. Request Metrics
    s2 = wb.create_sheet("Request Metrics")
    s2.append(["Request Metric", "Measured Value", "Unit"])
    style_header(s2, row_idx=1)
    for row in [
        ("Total Requests", m.get("totalRequests", "N/A"), "requests"),
        ("Requests Per Second (RPS)", m.get("rps", "N/A"), "req/s"),
        ("Failed Requests", m.get("failedRequests", "N/A"), "requests"),
        ("Error Rate", m.get("errorRatePct", "N/A"), "%"),
        ("Data Received", m.get("dataReceivedBytes", "N/A"), "bytes"),
        ("Data Sent", m.get("dataSentBytes", "N/A"), "bytes"),
    ]:
        s2.append(list(row))
    s2.freeze_panes = "A2"
    set_column_widths(s2, [32, 24, 16])

    # 3. Response Time Metrics
    s3 = wb.create_sheet("Response Time Metrics")
    s3.append(["Latency Percentile / Stat", "Measured Value (ms)"])
    style_header(s3, row_idx=1)
    for row in [
        ("Average Response Time", m.get("avgResponseTimeMs", "N/A")),
        ("Minimum Response Time", m.get("minResponseTimeMs", "N/A")),
        ("Median (p50) Response Time", m.get("medianResponseTimeMs", "N/A")),
        ("90th Percentile (p90)", m.get("p90ResponseTimeMs", "N/A")),
        ("95th Percentile (p95)", m.get("p95ResponseTimeMs", "N/A")),
        ("99th Percentile (p99)", m.get("p99ResponseTimeMs", "N/A")),
        ("Maximum Response Time", m.get("maxResponseTimeMs", "N/A")),
    ]:
        s3.append(list(row))
    s3.freeze_panes = "A2"
    set_column_widths(s3, [32, 24])

    # 4. HTTP Status Codes
    s4 = wb.create_sheet("HTTP Status Codes")
    s4.append(["Status Code / Group", "Request Count"])
    style_header(s4, row_idx=1)
    if not codes:
        s4.append(["SKIPPED", data.get("reason", "No K6 execution data")])
    else:
        for k, v in codes.items():
            s4.append([k, v])
    s4.freeze_panes = "A2"
    set_column_widths(s4, [28, 36])

    # 5. Threshold Results
    s5 = wb.create_sheet("Threshold Results")
    s5.append(["Metric", "Threshold Expression", "Status"])
    style_header(s5, row_idx=1)
    if not thresholds:
        s5.append(["-", data.get("reason", "No thresholds evaluated"), status])
        apply_status_style(s5.cell(2, 3), status)
    else:
        for t in thresholds:
            s5.append([t.get("metric", ""), t.get("threshold", ""), t.get("status", "")])
            apply_status_style(s5.cell(s5.max_row, 3), t.get("status", ""))
    s5.freeze_panes = "A2"
    add_status_conditional_formatting(s5, "C", 2, s5.max_row)
    set_column_widths(s5, [28, 36, 16])

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(out_path)
    print(f"Generated: {out_path}")
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", choices=["selenium", "appium", "load", "all"], default="all")
    args = parser.parse_args()

    if args.target in ("selenium", "all"):
        build_selenium_report()
    if args.target in ("appium", "all"):
        build_appium_report()
    if args.target in ("load", "all"):
        build_load_report()


if __name__ == "__main__":
    main()
