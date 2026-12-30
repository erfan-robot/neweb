"""Browser smoke test of the actual historical UI (Playwright is test-only)."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_EXECUTABLE") or None,
        args=["--no-sandbox", "--disable-dev-shm-usage"],
    )
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    console_diagnostics = []
    failed = []
    external = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: console_diagnostics.append(f"{m.type}: {m.text[:600]}") if m.type in ("error", "warning") and len(console_diagnostics) < 40 else None)
    page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("request", lambda r: external.append(r.url) if r.url.startswith(("http:", "https:")) and not r.url.startswith(("http://127.0.0.1:5173/", "http://127.0.0.1:8000/")) else None)
    try:
        page.goto("http://127.0.0.1:5173/", wait_until="domcontentloaded", timeout=60000)
        for label in ["Connected", "Content Browser", "Code", "Terminal", "Detail"]:
            page.get_by_text(label, exact=True).first.wait_for(timeout=60000)
        page.wait_for_function("globalThis.neweb?.running === true", timeout=60000)
        page.locator(".monaco-editor").first.wait_for(timeout=60000)
        page.get_by_text("Methods", exact=True).click()
        page.wait_for_timeout(2000)
        assert not errors, errors
        assert not failed, failed
        assert not external, external
        print("Editor connected; Content Browser, Code/Monaco, Terminal, Detail visible; Methods opened; no page errors, failed or external HTTP requests.")
        page.screenshot(path=os.environ.get("NEWEB_SCREENSHOT", "neweb-preview.png"))
    except Exception:
        # Failure-only diagnostics for the synthetic local editor smoke. Do not
        # alter any acceptance condition, timeout, or expected UI assertion.
        print("Browser page errors:", errors[:20])
        print("Browser console diagnostics:", console_diagnostics)
        print("Failed requests:", failed[:20])
        print("External requests:", external[:20])
        try:
            print("Browser runtime state:", page.evaluate("""() => ({hasEngine: !!globalThis.neweb, running: globalThis.neweb?.running ?? null, title: document.title})"""))
            page.screenshot(path=os.environ.get("NEWEB_SCREENSHOT", "neweb-preview.png"), timeout=5000)
        except Exception as diagnostic_error:
            print("Additional diagnostics unavailable:", str(diagnostic_error)[:300])
        raise
    finally:
        browser.close()
