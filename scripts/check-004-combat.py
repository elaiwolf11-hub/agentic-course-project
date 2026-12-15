"""Headless player-side smoke check for spec 004: health bar, the Brute, punches, slashes, Del, End and Run over.
Fakes pointer lock, so the real mouse is never captured. Plays no sound.

Usage: npm run build, then npm run preview in another terminal, then:
  python scripts/check-004-combat.py docs/evidence/004-builder
"""
import math, re, sys
from playwright.sync_api import sync_playwright

URL = "http://localhost:4173/?model=stickman"  # these checks are about the game's logic, not the model (spec 008d reading 17)
BODY = 1.8
SENS = 0.0025
FAKE_LOCK = """
Object.defineProperty(Document.prototype, 'pointerLockElement', { get() { return document.getElementById('app'); } });
HTMLCanvasElement.prototype.requestPointerLock = function (_options) { return Promise.resolve(); };
window.__fakeLock = true;
"""
results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS" if ok else "FAIL"), name, "-", detail)


def debug(page):
    return page.text_content("#debug") or ""


def line(page, label):
    m = re.search(rf"^{re.escape(label)}: (.*)$", debug(page), re.M)
    return m.group(1) if m else None


def me(page):
    m = re.search(r"^position: x (-?[\d.]+), z (-?[\d.]+)", debug(page), re.M)
    return float(m.group(1)) * BODY, float(m.group(2)) * BODY


def brute(page):
    m = re.search(r"^Brute position: x (-?[\d.]+) m, z (-?[\d.]+) m", debug(page), re.M)
    return (float(m.group(1)), float(m.group(2))) if m else None


def brute_hp(page):
    v = line(page, "Brute HP")
    return int(v.split(" / ")[0]) if v else None


def my_hp(page):
    return int(page.text_content("#health-text").split(" / ")[0])


class Aimer:
    def __init__(self, page):
        self.page, self.yaw = page, 0.0

    def face_brute(self):
        b = brute(self.page)
        if not b:
            return None
        px, pz = me(self.page)
        yaw = math.atan2(-(b[0] - px), -(b[1] - pz))
        self.page.evaluate(
            f"document.dispatchEvent(new MouseEvent('mousemove', {{ movementX: {-(yaw - self.yaw) / SENS}, movementY: 0 }}))"
        )
        self.yaw = yaw
        return math.hypot(b[0] - px, b[1] - pz)


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=["--use-angle=swiftshader", "--mute-audio"])
    page = browser.new_page(viewport={"width": 1280, "height": 720})
    page.add_init_script(FAKE_LOCK)
    page.goto(URL)
    page.wait_for_timeout(1500)
    fake = page.evaluate("window.__fakeLock === true && document.pointerLockElement?.id === 'app'")
    check("pointer lock is faked before the first click", fake)
    if not fake:
        browser.close()
        sys.exit(1)
    page.mouse.click(640, 360)  # first click: fake lock (also a punch at nothing)
    page.keyboard.press("F3")
    page.wait_for_timeout(300)

    check("health bar shows name and full HP", page.text_content("#health-name") == "Test Character" and my_hp(page) == 100,
          f"{page.text_content('#health-name')} {page.text_content('#health-text')}")
    check("a Brute spawns at the start", brute(page) is not None, line(page, "Brute state") or "none")
    a = Aimer(page)
    a.face_brute()
    page.screenshot(path=sys.argv[1] + "-spawn.png")

    # Let it come to us, then punch while it is in reach.
    for _ in range(80):
        if (a.face_brute() or 99) < 2.0:
            break
        page.wait_for_timeout(50)
    before = brute_hp(page)
    for _ in range(6):
        a.face_brute()
        page.mouse.click(640, 360)
        page.wait_for_timeout(400)
    after = brute_hp(page)
    check("punches lower the Brute's HP", after is not None and before is not None and after < before, f"{before} -> {after}")
    page.screenshot(path=sys.argv[1] + "-punch.png")

    # Slash it from where we stand.
    a.face_brute()
    s_before = brute_hp(page)
    page.mouse.click(640, 360, button="right")
    page.wait_for_timeout(600)
    s_after = brute_hp(page)
    check("a slash lowers the Brute's HP", s_before is not None and s_after is not None and s_after < s_before, f"{s_before} -> {s_after}")

    # Stand still and let it hit us.
    for _ in range(60):
        if my_hp(page) < 100:
            break
        page.wait_for_timeout(100)
    check("the Brute's strike lowers the Character's HP", my_hp(page) < 100, page.text_content("#health-text"))
    page.screenshot(path=sys.argv[1] + "-hit.png")

    # End pauses spawns; Del erases the Brute; nothing comes back while paused.
    page.keyboard.press("End")
    page.wait_for_timeout(200)
    check("End shows the paused label", page.is_visible("#spawn-paused") and line(page, "Brute spawns") == "paused",
          page.text_content("#spawn-paused"))
    page.keyboard.press("Delete")
    page.wait_for_timeout(300)
    check("Del erases the Brute", brute(page) is None, line(page, "Brute") or "")
    page.wait_for_timeout(6000)
    check("no Brute returns while paused", brute(page) is None, line(page, "Brute") or "")
    page.keyboard.press("End")
    first_seen = None
    for _ in range(140):  # poll fast, so the distance is read before the Brute has walked far
        if brute(page):
            first_seen = a.face_brute()
            break
        page.wait_for_timeout(50)
    check("a Brute returns after End again", first_seen is not None, line(page, "Brute state") or "none")
    check("it spawns far away (15 m rule, minus at most 0.1 s of walking)", (first_seen or 0) >= 14, f"{first_seen or 0:.1f} m")

    # Let it kill us: Run over shows, then full HP.
    seen_run_over = False
    for _ in range(400):
        if page.is_visible("#run-over"):
            seen_run_over = True
            page.screenshot(path=sys.argv[1] + "-run-over.png")
            break
        page.wait_for_timeout(100)
    check("Run over shows at zero HP", seen_run_over and page.text_content("#run-over") == "Run over")
    page.wait_for_timeout(3000)
    check("after Run over: full HP", my_hp(page) == 100 and not page.is_visible("#run-over"), page.text_content("#health-text"))
    browser.close()
sys.exit(0 if all(results) else 1)
