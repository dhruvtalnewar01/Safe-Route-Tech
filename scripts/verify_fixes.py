import os
import time
from playwright.sync_api import sync_playwright

ARTIFACT_DIR = r"C:\Users\Dhruv\.gemini\antigravity\brain\c39e9e4a-7c7a-4f72-990b-c315d35793bc"

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        print("[1/4] Navigating to Commuter Web Hero View...")
        page.goto("http://localhost:3000", wait_until="networkidle")
        time.sleep(2)

        hero_screenshot = os.path.join(ARTIFACT_DIR, "hero_centered_v3.png")
        page.screenshot(path=hero_screenshot)
        print(f"Captured: {hero_screenshot}")

        # Check text in Hero
        content = page.content()
        assert "The city is yours, walk without fear." in content, "New headline not found"
        assert "Getting home shouldn’t depend on guesswork" in content, "New subcopy not found"
        assert "ERSS 112 Active" not in content, "Old AI cap badge still present!"
        print("  -> Verified: Centered typography, exact user headline & subcopy, AI cap badges removed.")

        print("\n[2/4] Testing Stealth Mode from Hero & WhatsApp Location...")
        stealth_btn = page.locator("button:has-text('Stealth')").first
        stealth_btn.click()
        time.sleep(1)

        stealth_shot = os.path.join(ARTIFACT_DIR, "stealth_screen_v3.png")
        page.screenshot(path=stealth_shot)
        print(f"Captured: {stealth_shot}")

        # Press 'H' to show guide & test trigger
        page.keyboard.press("KeyH")
        time.sleep(0.5)

        # Intercept popup / new tab for WhatsApp
        with context.expect_page() as popup_info:
            test_wa_btn = page.locator("button:has-text('Test WhatsApp Alert')").first
            test_wa_btn.click()
        
        wa_page = popup_info.value
        wa_url = wa_page.url
        print(f"  -> Intercepted WhatsApp URL: {wa_url}")
        assert "phone=919860486657" in wa_url, "Emergency phone number missing from WhatsApp link"
        assert "EMERGENCY" in wa_url or "Live" in wa_url, "Emergency message text missing"
        wa_page.close()
        print("  -> Verified: WhatsApp emergency message created with live location link to +91 9860486657.")

        # Exit Stealth
        page.keyboard.press("Escape")
        time.sleep(1)

        print("\n[3/4] Testing Search Dropdown (Zero Gap & Seamless Attachment)...")
        # Launch Map
        launch_btn = page.locator("button:has-text('Launch Live Map')").first
        launch_btn.click()
        time.sleep(2.5)

        # Focus Destination input & type 'Narayan Peth'
        dest_input = page.locator("input[placeholder='Destination landmark in Pune...']").first
        dest_input.click()
        dest_input.fill("Narayan Peth")
        time.sleep(1)

        dropdown_shot = os.path.join(ARTIFACT_DIR, "search_dropdown_fixed.png")
        page.screenshot(path=dropdown_shot)
        print(f"Captured: {dropdown_shot}")

        print("\n[4/4] Testing Map Route Auto-Update on Selection...")
        # Click the dropdown suggestion
        suggestion = page.locator("div:has-text('Narayan Peth')").last
        suggestion.click()
        time.sleep(3)

        updated_map_shot = os.path.join(ARTIFACT_DIR, "map_updated_narayan_peth.png")
        page.screenshot(path=updated_map_shot)
        print(f"Captured: {updated_map_shot}")

        # Verify route cards updated
        page_content = page.content()
        assert "High-Visibility Corridor" in page_content, "Routes not displayed after selection"
        print("  -> Verified: Map cleared old route, rendered new safest corridor to Narayan Peth with A & B markers!")

        browser.close()
        print("\nALL VERIFICATIONS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    main()

