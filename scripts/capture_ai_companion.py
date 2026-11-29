import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto("http://localhost:3000")
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2500)

    # Scroll inside the panel to the AI companion
    ai_box = page.locator("text=SafeRoute AI Companion").first
    ai_box.scroll_into_view_if_needed()
    page.wait_for_timeout(1000)

    # Type query into AI companion
    ai_input = page.locator("input[placeholder='Ask AI about street safety, Damini squad, or routes...']").first
    ai_input.fill("Is FC Road safe to walk at 11 PM?")
    page.wait_for_timeout(500)
    page.locator("button[title='Send Query to SafeRoute AI']").first.click(force=True)
    
    print("Waiting for OpenAI response...")
    page.wait_for_timeout(4500)

    # Scroll to the latest message
    ai_input.scroll_into_view_if_needed()
    page.wait_for_timeout(1000)

    page.screenshot(path=r"C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\ai_companion_chat_scrolled.png")
    print("SUCCESS: Captured ai_companion_chat_scrolled.png")
    browser.close()
