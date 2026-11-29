from playwright.sync_api import sync_playwright
import time
import os

def test_ui():
    print('Starting Playwright headless verification for both apps...')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)

        # 1. Commuter Web (localhost:3000)
        context1 = browser.new_context(viewport={'width': 1440, 'height': 900})
        page1 = context1.new_page()

        console_errors1 = []
        page1.on('console', lambda msg: console_errors1.append(msg.text) if msg.type == 'error' else None)

        print('Navigating to Commuter Web (http://localhost:3000)...')
        page1.goto('http://localhost:3000', wait_until='networkidle', timeout=15000)
        time.sleep(3)

        # Check page title and core UI elements
        title1 = page1.title()
        print(f'Commuter Web Title: "{title1}"')
        assert 'SafeRoute Pune' in title1, 'Commuter web title mismatch'

        # Check search input presence
        origin_input = page1.locator('input[placeholder*="Origin"]')
        assert origin_input.is_visible(), 'Origin input not visible'
        print('Origin search capsule visible.')

        dest_input = page1.locator('input[placeholder*="Destination"]')
        assert dest_input.is_visible(), 'Destination input not visible'
        print('Destination search capsule visible.')

        # Check map canvas presence
        canvas1 = page1.locator('.maplibregl-canvas')
        assert canvas1.is_visible(), 'MapLibre canvas not visible on Commuter Web'
        print('MapLibre GL canvas rendered successfully on Commuter Web.')

        # Take screenshot of Commuter Web
        os.makedirs('verification_screens', exist_ok=True)
        page1.screenshot(path='verification_screens/commuter_web_1440.png')
        print('Saved screenshot: verification_screens/commuter_web_1440.png')

        # 2. Authority Command Web (localhost:3001)
        context2 = browser.new_context(viewport={'width': 1440, 'height': 900})
        page2 = context2.new_page()

        console_errors2 = []
        page2.on('console', lambda msg: console_errors2.append(msg.text) if msg.type == 'error' else None)

        print('\nNavigating to Authority Command Web (http://localhost:3001)...')
        page2.goto('http://localhost:3001', wait_until='networkidle', timeout=15000)
        time.sleep(3)

        title2 = page2.title()
        print(f'Authority Command Web Title: "{title2}"')
        assert 'SafeRoute Command' in title2, 'Authority command web title mismatch'

        # Check telemetry bar and KPI presence
        rail = page2.locator('text=Authority Command OS')
        assert rail.is_visible(), 'Operations Rail not visible'
        print('Operations Rail visible.')

        canvas2 = page2.locator('.maplibregl-canvas')
        assert canvas2.is_visible(), 'MapLibre canvas not visible on Authority Web'
        print('MapLibre GL canvas rendered successfully on Authority Command Web.')

        # Take screenshot of Authority Web
        page2.screenshot(path='verification_screens/authority_web_1440.png')
        print('Saved screenshot: verification_screens/authority_web_1440.png')

        print('\nConsole Errors check:')
        print(f'  Commuter Web Errors: {len(console_errors1)}')
        if console_errors1:
            print('   ', console_errors1[:3])
        print(f'  Authority Web Errors: {len(console_errors2)}')
        if console_errors2:
            print('   ', console_errors2[:3])

        browser.close()
        print('\n[SUCCESS] Playwright headless browser check 100% verified!')

if __name__ == '__main__':
    test_ui()
