"""Headless player-side check for spec 003 AC3, AC8 and AC11 across a reload. Fakes pointer lock, so the real mouse is never captured.

Usage: npm run build, then npm run preview in another terminal, then: python scripts/check-003-reload.py docs/evidence/003-builder
"""
import math, re, sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:4173/?model=stickman"  # these checks are about the game's logic, not the model (spec 008d reading 17)
KEY = "agentic-course.bestTime"
BODY = 1.8
SENS = 0.0025
FAKE_LOCK = """
Object.defineProperty(Document.prototype, 'pointerLockElement', { get() { return document.getElementById('app'); } });
HTMLCanvasElement.prototype.requestPointerLock = function () { return Promise.resolve(); };
"""
results = []
def check(name, ok, detail):
    results.append(ok); print(("PASS" if ok else "FAIL"), name, "-", detail)

def position(page):
    m = re.search(r"position: x (-?[\d.]+), z (-?[\d.]+)", page.text_content("#debug"))
    return float(m.group(1)) * BODY, float(m.group(2)) * BODY

class Walker:
    def __init__(self, page): self.page, self.yaw = page, 0.0
    def face(self, yaw):
        self.page.evaluate(f"document.dispatchEvent(new MouseEvent('mousemove', {{ movementX: {-(yaw - self.yaw) / SENS}, movementY: 0 }}))")
        self.yaw = yaw
    def walk_to(self, x, z, timeout_ms=8000):
        held = False
        for _ in range(timeout_ms // 40):
            px, pz = position(self.page)
            dx, dz = x - px, z - pz
            if math.hypot(dx, dz) < 0.4:
                break
            self.face(math.atan2(-dx, -dz))
            if not held: self.page.keyboard.down("w"); held = True
            self.page.wait_for_timeout(40)
        if held: self.page.keyboard.up("w")
        self.page.wait_for_timeout(500)
        return position(self.page)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--use-angle=swiftshader", "--mute-audio"])
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.add_init_script(FAKE_LOCK)
    page.goto(URL)
    page.evaluate(f"localStorage.setItem('{KEY}', '31.25')")
    page.reload(); page.wait_for_timeout(1500)
    check("AC8 saved best shows after reload", page.text_content("#best-time") == "31.25", page.text_content("#best-time"))
    page.keyboard.press("F3"); page.wait_for_timeout(300)
    w = Walker(page)
    w.walk_to(-22, 22)
    t1 = page.text_content("#timer"); page.wait_for_timeout(1000); t2 = page.text_content("#timer")
    check("AC3 start plate starts the timer", float(t2) > float(t1) > 0, f"{t1} then {t2}")
    w.walk_to(-28, 15)
    check("AC11 Reset Record clears the best", page.text_content("#best-time") == "--", page.text_content("#best-time"))
    t3 = page.text_content("#timer"); page.wait_for_timeout(1000); t4 = page.text_content("#timer")
    check("AC11 running timer keeps counting", float(t4) > float(t3) > float(t2), f"{t3} then {t4}")
    page.screenshot(path=sys.argv[1] + "-reset-record.png")
    page.reload(); page.wait_for_timeout(1500)
    check("AC11 best stays empty after reload", page.text_content("#best-time") == "--", page.text_content("#best-time"))
    check("AC11 storage key removed", page.evaluate(f"localStorage.getItem('{KEY}')") is None, "")
    browser.close()
sys.exit(0 if all(results) else 1)
