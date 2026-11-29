import os
import time
from playwright.sync_api import sync_playwright

ARTIFACT_DIR = r"C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc"

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})

        print("Navigating to http://localhost:3000...")
        page.goto("http://localhost:3000", wait_until="networkidle")
        time.sleep(2)

        # If on Hero section, click Launch Live Map
        launch_btn = page.locator("text=Launch Live Map")
        if launch_btn.count() > 0 and launch_btn.first.is_visible():
            print("Clicking 'Launch Live Map'...")
            launch_btn.first.click()
            time.sleep(2)

        # 1. Panel top section
        panel = page.locator("aside")
        if panel.count() > 0:
            panel.first.screenshot(path=os.path.join(ARTIFACT_DIR, "panel_top_bolder_v5.png"))
            print("Saved panel_top_bolder_v5.png")

        # 2. Scroll panel down to capture AI companion & route cards
        shell = page.locator("aside .liquid-glass-shell")
        if shell.count() > 0:
            shell.first.evaluate("el => el.scrollTop = 500")
            time.sleep(1)
            panel.first.screenshot(path=os.path.join(ARTIFACT_DIR, "panel_scrolled_ai_cards_v5.png"))
            print("Saved panel_scrolled_ai_cards_v5.png")

            # Scroll further down to capture exact route cards and report button
            shell.first.evaluate("el => el.scrollTop = 1100")
            time.sleep(1)
            panel.first.screenshot(path=os.path.join(ARTIFACT_DIR, "panel_scrolled_bottom_v5.png"))
            print("Saved panel_scrolled_bottom_v5.png")

            # Scroll back up
            shell.first.evaluate("el => el.scrollTop = 0")
            time.sleep(1)

        # 3. Open ConditionReporterDrawer and capture full drawer
        report_btn = page.locator("text=Report Road Hazard")
        if report_btn.count() > 0:
            report_btn.first.click()
            time.sleep(1)
            # Find the drawer container
            drawer = page.locator(".fixed.inset-0 .bg-white.backdrop-blur-xl")
            if drawer.count() > 0:
                drawer.first.screenshot(path=os.path.join(ARTIFACT_DIR, "reporter_drawer_full_bolder_v5.png"))
                print("Saved reporter_drawer_full_bolder_v5.png")
            # Close drawer
            close_btn = page.locator("button[title='Close Reporter']")
            if close_btn.count() > 0:
                close_btn.first.click()
                time.sleep(1)

        # 4. Open PrivacyVaultDrawer and capture full drawer
        vault_btn = page.locator("button:has-text('Vault')")
        if vault_btn.count() > 0:
            vault_btn.first.click()
            time.sleep(1)
            vault_drawer = page.locator(".fixed.inset-0 .backdrop-blur-xl")
            if vault_drawer.count() > 0:
                vault_drawer.first.screenshot(path=os.path.join(ARTIFACT_DIR, "privacy_vault_full_bolder_v5.png"))
                print("Saved privacy_vault_full_bolder_v5.png")
            # Close vault
            close_vault_btn = page.locator("button[title='Close Vault']")
            if close_vault_btn.count() > 0:
                close_vault_btn.first.click()
                time.sleep(1)

        browser.close()
        print("Completed visual verification pass.")

if __name__ == "__main__":
    run()
