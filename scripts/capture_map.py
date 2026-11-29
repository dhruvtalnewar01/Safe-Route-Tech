import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto("http://localhost:3000", wait_until="networkidle")
    time.sleep(1)
    
    # Click the "Launch Live Map" button in the hero navbar or prompt card
    btn = page.locator("button:has-text('Launch Live Map')").first
    btn.click()
    time.sleep(3)
    
    page.screenshot(path=r"C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\commuter_map_v2_1440.png")
    print("Map view captured successfully!")
    browser.close()
