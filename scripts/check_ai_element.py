from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2500)
    print('FOUND AI COMPANION COUNT:', page.locator('text=SafeRoute AI Companion').count())
    print('FOUND OPENAI BADGE COUNT:', page.locator('text=OpenAI').count())
    
    # Scroll inside aside
    panel = page.locator('aside').first
    # Scroll the aside element down
    page.evaluate("document.querySelector('aside .overflow-y-auto').scrollTop = 600")
    page.wait_for_timeout(1000)
    panel.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\left_panel_scrolled_verified.png')
    print('PANEL SCREENSHOT SAVED')
    browser.close()
