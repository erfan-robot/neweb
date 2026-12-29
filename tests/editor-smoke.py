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
    failed = []
    external = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: failed.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    page.on("request", lambda r: external.append(r.url) if r.url.startswith(("http:", "https:")) and not r.url.startswith(("http://127.0.0.1:5173/", "http://127.0.0.1:8000/")) else None)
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
    browser.close()
