from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    ai_box = page.locator('text=SafeRoute AI Companion').first
    print('BOUNDING BOX:', ai_box.bounding_box())
    # print outer html of parent
    parent = ai_box.locator('xpath=ancestor::div[contains(@class, \"rounded-2xl\")][1]')
    print('PARENT CLASS:', parent.get_attribute('class'))
    browser.close()
