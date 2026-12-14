"""Headless player-side smoke check for spec 006: Pillars and shadows, the Ninja's F3 lines, Insert and Home,
and the frame rate with shadows drawn. Fakes pointer lock, so the real mouse is never captured. Plays no sound.

Usage: npm run build, then npm run preview in another terminal, then:
  python scripts/check-006-ninja.py docs/evidence/006-builder [gpu]
"""
import re, sys, time
from playwright.sync_api import sync_playwright

URL = "http://localhost:4173/?model=stickman"  # these checks are about the game's logic, not the model (spec 008d reading 17)
FAKE_LOCK = """
Object.defineProperty(Document.prototype, 'pointerLockElement', { get() { return document.getElementById('app'); } });
HTMLCanvasElement.prototype.requestPointerLock = function (_options) { return Promise.resolve(); };
window.__fakeLock = true;
"""
results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS" if ok else "FAIL"), name, "-", detail)


def line(page, label):
    m = re.search(rf"^{re.escape(label)}: (.*)$", page.text_content("#debug") or "", re.M)
    return m.group(1) if m else None


def wait_for(page, predicate, seconds):
    end = time.time() + seconds
    while time.time() < end:
        if predicate():
            return True
        page.wait_for_timeout(100)
    return False


def fps(page):
    m = re.search(r"([\d.]+)", page.text_content("#fps") or "")
    return float(m.group(1)) if m else 0.0


def main():
    out = sys.argv[1]
    gpu = len(sys.argv) > 2 and sys.argv[2] == "gpu"
    args = ["--mute-audio"] + (["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] if gpu else ["--use-angle=swiftshader"])
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=args)
        page = browser.new_context(viewport={"width": 1280, "height": 720}).new_page()
        page.add_init_script(FAKE_LOCK)
        page.goto(URL)
        check("fake pointer lock active", page.evaluate("window.__fakeLock === true"))
        page.click("#app")
        page.keyboard.press("F3")
        check("Ninja spawns within 8 s", wait_for(page, lambda: line(page, "Ninja HP") is not None, 8), str(line(page, "Ninja HP")))
        for label in ["Ninja HP", "Ninja position", "Ninja feet height", "Ninja state", "Ninja seen", "Ninja in shadow", "Ninja spawns"]:
            check(f"F3 shows {label}", line(page, label) is not None, str(line(page, label)))
        check("Brute lines still there", line(page, "Brute spawns") is not None)
        page.screenshot(path=out + "-shadows.png")

        page.keyboard.press("Insert")
        page.wait_for_timeout(300)
        check("Insert erases the Ninja", line(page, "Ninja HP") is None and "Ninja: none" in (page.text_content("#debug") or ""))
        page.keyboard.press("Home")
        page.wait_for_timeout(300)
        check("Home shows the paused label", page.is_visible("#ninja-spawn-paused"))
        check("F3 says Ninja spawns paused", line(page, "Ninja spawns") == "paused")
        page.wait_for_timeout(6000)
        check("no Ninja while paused", line(page, "Ninja HP") is None)
        page.keyboard.press("Home")
        check("Home again brings one at once", wait_for(page, lambda: line(page, "Ninja HP") is not None, 1.5))
        check("label hidden again", not page.is_visible("#ninja-spawn-paused"))

        # Frame rate while moving, with shadows drawn.
        page.keyboard.down("w")
        samples = []
        for _ in range(10):
            page.wait_for_timeout(1000)
            samples.append(fps(page))
        page.keyboard.up("w")
        average = sum(samples) / len(samples)
        print("fps samples", samples)
        check("frame rate while moving (info)", True, f"average {average:.1f}")
        page.screenshot(path=out + "-moving.png")
        browser.close()
    print(f"{sum(results)}/{len(results)} passed")
    sys.exit(0 if all(results) else 1)


main()
