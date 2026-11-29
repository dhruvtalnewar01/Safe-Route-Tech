import time
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 900})
    page.goto('http://localhost:3000')
    page.locator('button:has-text("Launch Live Map")').first.click()
    time.sleep(2)
    dest_input = page.locator("input[placeholder='Destination landmark in Pune...']").first
    dest_input.click()
    dest_input.fill('Narayan')
    time.sleep(1.5)
    page.screenshot(path=r'C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc\search_dropdown_open_verified.png')
    browser.close()
    print('SUCCESS: search_dropdown_open_verified.png captured')
