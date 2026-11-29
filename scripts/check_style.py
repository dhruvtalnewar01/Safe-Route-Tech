from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    
    # Check parent
    res = page.evaluate("""() => {
        const el = Array.from(document.querySelectorAll('*')).find(e => e.textContent && e.textContent.includes('SafeRoute AI Companion') && e.classList.contains('rounded-2xl'));
        if (!el) return 'NOT FOUND';
        return {
            outerHTML: el.outerHTML.slice(0, 300),
            clientHeight: el.clientHeight,
            offsetHeight: el.offsetHeight,
            scrollHeight: el.scrollHeight,
            computedHeight: window.getComputedStyle(el).height,
            display: window.getComputedStyle(el).display,
            overflow: window.getComputedStyle(el).overflow
        };
    }""")
    print('RESULT:', res)
    browser.close()
