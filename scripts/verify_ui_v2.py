import os
import time
from playwright.sync_api import sync_playwright

ARTIFACT_DIR = r"C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc"

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        
        # 1. Commuter Web Hero View
        print("Navigating to Commuter Web (Hero View)...")
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        page.goto("http://localhost:3000", wait_until="networkidle")
        time.sleep(2)
        
        hero_shot = os.path.join(ARTIFACT_DIR, "commuter_hero_1440.png")
        page.screenshot(path=hero_shot)
        print(f"Captured: {hero_shot}")

        # 2. Transition from Hero to Live Map View
        print("Clicking Launch Live Map...")
        btn = page.locator("button:has-text('Launch Live Map')").first
        btn.click()
        time.sleep(3)
        map_shot = os.path.join(ARTIFACT_DIR, "commuter_map_v2_1440.png")
        page.screenshot(path=map_shot)
        print(f"Captured: {map_shot}")
        
        page.close()
        context.close()

        # 3. Authority Command Web
        print("Navigating to Authority Command Web...")
        context_auth = browser.new_context(viewport={"width": 1440, "height": 900})
        page_auth = context_auth.new_page()
        page_auth.goto("http://localhost:3001", wait_until="networkidle")
        time.sleep(4)
        
        auth_shot = os.path.join(ARTIFACT_DIR, "authority_command_v2_1440.png")
        page_auth.screenshot(path=auth_shot)
        print(f"Captured: {auth_shot}")

        page_auth.close()
        context_auth.close()
        browser.close()
        print("ALL UI SCREENSHOTS CAPTURED SUCCESSFULLY!")

if __name__ == "__main__":
    main()
