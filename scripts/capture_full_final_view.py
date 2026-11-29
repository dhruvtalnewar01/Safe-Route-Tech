import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    
    # Scroll slightly to show AI companion in context
    page.evaluate("document.querySelector('aside .overflow-y-auto').scrollTop = 150")
    page.wait_for_timeout(1000)

    page.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\commuter_hud_with_ai_v4.png')
    print("SUCCESS: Captured commuter_hud_with_ai_v4.png")
    browser.close()
