from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page()
    page.goto('http://localhost:3000')
    page.wait_for_timeout(2000)
    page.locator('button:has-text("Launch Live Map")').first.click()
    page.wait_for_timeout(2000)
    
    rules = page.evaluate("""() => {
        const el = Array.from(document.querySelectorAll('*')).find(e => e.textContent && e.textContent.includes('SafeRoute AI Companion') && e.classList.contains('rounded-2xl'));
        if (!el) return 'NOT FOUND';
        const styles = window.getComputedStyle(el);
        return {
            maxHeight: styles.maxHeight,
            minHeight: styles.minHeight,
            height: styles.height,
            flexShrink: styles.flexShrink,
            flexGrow: styles.flexGrow,
            parentFlex: window.getComputedStyle(el.parentElement).display,
            parentFlexDirection: window.getComputedStyle(el.parentElement).flexDirection
        };
    }""")
    print('RULES:', rules)
    browser.close()
