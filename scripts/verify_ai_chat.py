import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on('console', lambda msg: print('BROWSER CONSOLE:', msg.text))
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    
    # Scroll to the AI input
    ai_input = page.locator("input[placeholder='Ask AI about street safety, Damini squad, or routes...']").first
    ai_input.scroll_into_view_if_needed()
    page.wait_for_timeout(500)

    ai_input.fill("Is FC Road safe to walk at 11 PM?")
    page.wait_for_timeout(500)

    # Click send button
    send_btn = page.locator("button[title='Send Query to SafeRoute AI']").first
    send_btn.click()
    print("Clicked Send button, waiting for OpenAI response...")

    # Wait for response bubble to appear
    page.wait_for_selector("text=FC Road has good street lighting", timeout=10000)
    print("OpenAI response found on page!")

    page.wait_for_timeout(1000)
    parent = page.locator("div.rounded-2xl:has-text('SafeRoute AI Companion')").first
    parent.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\ai_companion_answered.png')
    print("SUCCESS: Captured ai_companion_answered.png")
    browser.close()
