from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.on('console', lambda msg: print('BROWSER CONSOLE:', msg.text))
    page.on('dialog', lambda dialog: print('BROWSER DIALOG:', dialog.message) or dialog.dismiss())
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Report Road Hazard or Broken Light")').first.click()
    page.wait_for_timeout(1000)
    page.locator("div.fixed.z-50 button:has-text('Dark Bus Stop')").first.click()
    page.wait_for_timeout(500)
    page.locator("button:has-text('Submit Incident Report')").first.click()
    page.wait_for_timeout(3000)
    print("FINISHED DEBUG RUN")
    browser.close()
