#!/usr/bin/env python3
"""
Farm2Fork Security Assessment Excel & Markdown Report Generator.
Reads Vulnerability Test Results/security-audit.json and outputs:
- endpoint-inventory.xlsx
- findings.xlsx
- security-review.md
- executive-summary.md
- dependency-report.md
"""

import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT_DIR / "Vulnerability Test Results"

HEADER_FILL = PatternFill("solid", fgColor="312E81")
HEADER_FONT = Font(bold=True, color="FFFFFF", size=11)
THIN_BORDER = Border(
    left=Side(style="thin", color="CBD5E1"),
    right=Side(style="thin", color="CBD5E1"),
    top=Side(style="thin", color="CBD5E1"),
    bottom=Side(style="thin", color="CBD5E1"),
)

SEV_STYLES = {
    "Critical": (PatternFill("solid", fgColor="FEE2E2"), Font(bold=True, color="991B1B")),
    "High": (PatternFill("solid", fgColor="FFEDD5"), Font(bold=True, color="9A3412")),
    "Medium": (PatternFill("solid", fgColor="FEF3C7"), Font(bold=True, color="92400E")),
    "Low": (PatternFill("solid", fgColor="DBEAFE"), Font(bold=True, color="1E40AF")),
}


def style_header(ws):
    ws.row_dimensions[1].height = 24
    for cell in ws[1]:
        cell.font = HEADER_FONT
        cell.fill = HEADER_FILL
        cell.alignment = Alignment(vertical="center", horizontal="left", wrap_text=True)
        cell.border = THIN_BORDER
    ws.freeze_panes = "A2"


def generate_endpoint_inventory_xlsx(endpoints: list[dict]):
    wb = Workbook()
    ws = wb.active
    ws.title = "Endpoint Inventory"
    ws.append([
        "Endpoint",
        "HTTP Method",
        "Authentication Required",
        "Expected Roles",
        "Controller/File Path",
        "Description",
    ])
    style_header(ws)

    for idx, ep in enumerate(endpoints, start=2):
        ws.append([
            ep.get("endpoint", ""),
            ep.get("method", ""),
            ep.get("authRequired", ""),
            ep.get("roles", ""),
            ep.get("filePath", ""),
            ep.get("description", ""),
        ])
        for cell in ws[idx]:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = THIN_BORDER

    ws.auto_filter.ref = f"A1:F{max(1, ws.max_row)}"
    for col_idx, w in enumerate([46, 22, 34, 24, 38, 52], start=1):
        ws.column_dimensions[get_column_letter(col_idx)].width = w

    out_path = OUT_DIR / "endpoint-inventory.xlsx"
    wb.save(out_path)
    print(f"Generated: {out_path}")


def generate_findings_xlsx(findings: list[dict], counts: dict, score: int):
    wb = Workbook()
    ws = wb.active
    ws.title = "Security Findings"
    ws.append([
        "Finding ID",
        "Severity",
        "Vulnerability Type",
        "File Path",
        "Endpoint",
        "Description",
        "Evidence",
        "Exploitation Scenario",
        "Impact",
        "Recommended Fix",
        "Remediation Status",
    ])
    style_header(ws)

    for idx, f in enumerate(findings, start=2):
        sev = f.get("severity", "Low")
        ws.append([
            f.get("id", ""),
            sev,
            f.get("type", ""),
            f.get("filePath", ""),
            f.get("endpoint", ""),
            f.get("description", ""),
            f.get("evidence", ""),
            f.get("scenario", ""),
            f.get("impact", ""),
            f.get("fix", ""),
            f.get("status", "Open"),
        ])
        for cell in ws[idx]:
            cell.alignment = Alignment(vertical="top", wrap_text=True)
            cell.border = THIN_BORDER
        if sev in SEV_STYLES:
            fill, font = SEV_STYLES[sev]
            ws.cell(idx, 2).fill = fill
            ws.cell(idx, 2).font = font

    ws.auto_filter.ref = f"A1:K{max(1, ws.max_row)}"
    for sev, (fill, font) in SEV_STYLES.items():
        ws.conditional_formatting.add(
            f"B2:B{max(2, ws.max_row)}",
            CellIsRule(operator="equal", formula=[f'"{sev}"'], fill=fill, font=font),
        )
    for col_idx, w in enumerate([12, 12, 34, 34, 26, 44, 38, 38, 34, 42, 18], start=1):
        ws.column_dimensions[get_column_letter(col_idx)].width = w

    # Summary sheet inside findings.xlsx for quick executive inspection
    s2 = wb.create_sheet("Summary")
    s2.append(["Metric", "Value"])
    style_header(s2)
    for row in [
        ("Total Open Findings", counts.get("total", 0)),
        ("Critical Findings", counts.get("critical", 0)),
        ("High Findings", counts.get("high", 0)),
        ("Medium Findings", counts.get("medium", 0)),
        ("Low Findings", counts.get("low", 0)),
        ("Fixed Findings", counts.get("fixed", 0)),
        ("Overall Security Score", f"{score}/100"),
    ]:
        s2.append(list(row))
    s2.column_dimensions["A"].width = 28
    s2.column_dimensions["B"].width = 20

    out_path = OUT_DIR / "findings.xlsx"
    wb.save(out_path)
    print(f"Generated: {out_path}")


def generate_markdown_reports(data: dict):
    counts = data["counts"]
    score = data["securityScore"]
    findings = data["findings"]
    dast = data["dast"]
    audits = data["npmAudits"]
    ext = data["externalScanners"]

    open_findings = [f for f in findings if f.get("status") != "Fixed"]
    top_three = open_findings[:3]

    # 1. executive-summary.md
    exec_lines = [
        "# Farm2Fork Security Assessment — Executive Summary",
        "",
        f"- **Assessment Date:** {data['generatedAt']}",
        f"- **Architecture:** React 19 + Vite SPA + Capacitor 7 Mobile (Android/iOS) + Supabase BaaS (PostgreSQL/RLS/Realtime) + Local Cache Fallback",
        f"- **Source Files Inspected:** {data['scannedFilesCount']}",
        f"- **Overall Security Score:** **{score}/100**",
        "",
        "## Findings Breakdown (Open)",
        "",
        "| Severity | Count |",
        "| --- | --- |",
        f"| **Total Findings** | **{counts['total']}** |",
        f"| Critical | {counts['critical']} |",
        f"| High | {counts['high']} |",
        f"| Medium | {counts['medium']} |",
        f"| Low | {counts['low']} |",
        f"| Remediated / Fixed | {counts['fixed']} |",
        "",
        "## Top Three Security Risks",
        "",
    ]
    for i, f in enumerate(top_three, start=1):
        exec_lines.append(f"{i}. **[{f['severity']}] {f['type']}** (`{f['filePath']}`) — {f['description']}")
    exec_lines.extend([
        "",
        "## Recommended Remediation Priorities",
        "",
        "1. **Immediate (High):** Replace permissive `USING (true)` RLS policies in `supabase/schema.sql` with `auth.uid()` and JWT role-based policies before connecting a live production Supabase project.",
        "2. **Immediate (High):** Remove plaintext password & Aadhaar columns from `public.users` and migrate all authentication (including Admin) exclusively to Supabase Auth / server-side verification without client-bundle credential literals.",
        "3. **Short-Term (Medium):** Set `android:allowBackup=\"false\"` in `android/app/src/main/AndroidManifest.xml`, externalize hardcoded URLs/API keys into environment variables, and enforce server-side RBAC.",
        "4. **Defense-in-Depth (Low):** Add `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options` headers at the web hosting layer.",
        "",
        "## Untested / Skipped Areas",
        "",
        f"- **API DAST:** {dast['apiStatus']} — " + (dast["checks"][0]["detail"] if dast["checks"] else "No API_BASE_URL configured."),
        f"- **Semgrep SAST CLI:** {'Executed' if ext['semgrep']['executed'] else ext['semgrep']['note']}",
        f"- **Trivy Scanner:** {'Executed' if ext['trivy']['executed'] else ext['trivy']['note']}",
        f"- **Gitleaks Scanner:** {'Executed' if ext['gitleaks']['executed'] else ext['gitleaks']['note']}",
        f"- **OWASP Dependency-Check:** {'Executed' if ext.get('owaspDependencyCheck', {}).get('executed') else ext.get('owaspDependencyCheck', {}).get('note', 'Executes in GitHub Actions')}",
    ])
    (OUT_DIR / "executive-summary.md").write_text("\n".join(exec_lines) + "\n", encoding="utf-8")

    # 2. security-review.md
    rev_lines = [
        "# Farm2Fork Backend & Application Security Review",
        "",
        "## 1. Backend & Architecture Inventory",
        "",
        "- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4",
        "- **Mobile Shell:** Capacitor 7 (`in.farm2fork.app`), Android Gradle + iOS Xcode",
        "- **Backend / BaaS:** Supabase (`@supabase/supabase-js` v2.49.1) PostgREST + GoTrue Auth + Realtime WebSockets; offline `localStorage` cache fallback (`src/lib/db.ts`)",
        "- **Database & ORM:** PostgreSQL (`supabase/schema.sql`, 10 tables) accessed via Supabase JS query builder",
        "- **Authentication:** Supabase email/password & Google OAuth + local seed credential verification (`src/components/AuthScreen.tsx`)",
        "- **Authorization:** React UI state guard (`AppContext.tsx:131`) + PostgreSQL RLS (`supabase/schema.sql:187-219`)",
        "- **File Handling:** Client-side `FileReader` for crop leaf image Canvas analysis (`AIDetectionPage.tsx`) and JSON database snapshot import (`CommunityAndDbPages.tsx`)",
        "- **Third-Party Integrations:** `api.data.gov.in` (Agmarknet e-NAM feed), Esri ArcGIS tile CDN (Leaflet maps), Google Fonts",
        "",
        "## 2. Confirmed & Remediated Security Findings",
        "",
    ]
    for f in findings:
        rev_lines.extend([
            f"### {f['id']} — [{f['severity']}] {f['type']} ({f['status']})",
            f"- **File Path:** `{f['filePath']}`",
            f"- **Endpoint / Scope:** `{f['endpoint']}`",
            f"- **Description:** {f['description']}",
            f"- **Evidence:** {f['evidence']}",
            f"- **Exploitation Scenario:** {f['scenario']}",
            f"- **Impact:** {f['impact']}",
            f"- **Recommended Fix:** {f['fix']}",
            "",
        ])
    rev_lines.extend([
        "## 3. Non-Destructive DAST Probes",
        "",
        "| Target | Check | Status | Detail |",
        "| --- | --- | --- | --- |",
    ])
    for chk in dast["checks"]:
        rev_lines.append(f"| {chk['target']} | {chk['check']} | {chk['status']} | {chk['detail']} |")
    (OUT_DIR / "security-review.md").write_text("\n".join(rev_lines) + "\n", encoding="utf-8")

    # 3. dependency-report.md
    dep_lines = [
        "# Farm2Fork Dependency & Supply-Chain Security Report",
        "",
        f"- **Generated At:** {data['generatedAt']}",
        "",
        "## External Security Scanners",
        "",
        f"- **Semgrep:** {'Executed (' + str(ext['semgrep'].get('resultsCount', 0)) + ' findings)' if ext['semgrep']['executed'] else ext['semgrep']['note']}",
        f"- **Trivy:** {'Executed' if ext['trivy']['executed'] else ext['trivy']['note']}",
        f"- **Gitleaks:** {'Executed (' + str(ext['gitleaks'].get('leaksCount', 0)) + ' leaks)' if ext['gitleaks']['executed'] else ext['gitleaks']['note']}",
        f"- **OWASP Dependency-Check:** {'Executed (' + str(ext.get('owaspDependencyCheck', {}).get('dependenciesCount', 0)) + ' deps)' if ext.get('owaspDependencyCheck', {}).get('executed') else ext.get('owaspDependencyCheck', {}).get('note', 'Executes in GitHub Actions')}",
        "",
        "## npm Audit Summary",
        "",
    ]
    for a in audits:
        dep_lines.append(f"### {a['label']} (`{a['dir']}`)")
        if a.get("ok") and a.get("vulnerabilities"):
            v = a["vulnerabilities"]
            dep_lines.append(
                f"- Critical: {v.get('critical', 0)} | High: {v.get('high', 0)} | Moderate: {v.get('moderate', 0)} | Low: {v.get('low', 0)} | Total: {v.get('total', 0)}"
            )
            if a.get("advisories"):
                dep_lines.extend(["", "| Package | Severity | Advisory | Fix Available |", "| --- | --- | --- | --- |"])
                for adv in a["advisories"]:
                    dep_lines.append(f"| {adv['package']} | {adv['severity']} | {adv['via']} | {adv['fixAvailable']} |")
        else:
            dep_lines.append(f"- {a.get('note', 'Offline or audit registry unreachable in current sandbox.')}")
        dep_lines.append("")
    (OUT_DIR / "dependency-report.md").write_text("\n".join(dep_lines) + "\n", encoding="utf-8")
    print("Generated: security-review.md, executive-summary.md, dependency-report.md")


def main():
    audit_path = OUT_DIR / "security-audit.json"
    if not audit_path.exists():
        raise FileNotFoundError(f"{audit_path} not found. Run scripts/run-security-audit.js first.")
    data = json.loads(audit_path.read_text(encoding="utf-8"))
    generate_endpoint_inventory_xlsx(data["endpoints"])
    generate_findings_xlsx(data["findings"], data["counts"], data["securityScore"])
    generate_markdown_reports(data)


if __name__ == "__main__":
    main()
