from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    
    # Target the AI companion card container
    ai_box = page.locator('text=SafeRoute AI Companion').first
    parent = page.locator("div.rounded-2xl:has-text('SafeRoute AI Companion')").first
    parent.scroll_into_view_if_needed()
    page.wait_for_timeout(1000)
    parent.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\ai_companion_card_component.png')
    print('SUCCESS: ai_companion_card_component.png captured')

    # Also capture full page with AI companion visible
    page.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\full_page_with_ai_companion.png')
    print('SUCCESS: full_page_with_ai_companion.png captured')
    browser.close()
