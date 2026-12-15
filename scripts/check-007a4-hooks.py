"""Headless builder-side smoke check for spec 007a-4: the debug hooks behind ?debug=1 and the F3 debug lines.
Fakes pointer lock, so the real mouse is never captured. Plays no sound.

Usage: npm run build, then npx vite preview --port <port> in another terminal, then:
  python scripts/check-007a4-hooks.py <screenshot-prefix> [base-url]
"""
import re, sys, time
from playwright.sync_api import sync_playwright

FAKE_LOCK = """
Object.defineProperty(Document.prototype, 'pointerLockElement', { get() { return document.getElementById('app'); } });
HTMLCanvasElement.prototype.requestPointerLock = function (_options) { return Promise.resolve(); };
window.__fakeLock = true;
"""
results = []


def check(name, ok, detail=""):
    results.append(ok)
    print(("PASS" if ok else "FAIL"), name, "-", detail)


def panel(page):
    return (page.text_content("#debug") or "").splitlines()


def line(page, label):
    m = re.search(rf"^{re.escape(label)}: (.*)$", page.text_content("#debug") or "", re.M)
    return m.group(1) if m else None


def open_game(browser, url):
    page = browser.new_context(viewport={"width": 1280, "height": 720}).new_page()
    page.add_init_script(FAKE_LOCK)
    page.goto(url)
    page.wait_for_function("document.getElementById('debug') !== null")
    page.keyboard.press("F3")
    page.wait_for_timeout(1500)
    return page


def call(page, js):
    return page.evaluate(js)


def main():
    out = sys.argv[1]
    base = sys.argv[2] if len(sys.argv) > 2 else "http://localhost:4173/"
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--mute-audio", "--use-angle=swiftshader"])

        plain = open_game(browser, base + "?model=stickman")
        check("no hooks without ?debug=1", call(plain, "typeof window.debugHooks") == "undefined")
        check("no debug line without ?debug=1", not any(l.startswith("debug hooks") for l in panel(plain)), panel(plain)[-1])

        test = open_game(browser, base + "?character=test&debug=1")
        check("hooks with ?character=test&debug=1", call(test, "typeof window.debugHooks") == "object")

        page = open_game(browser, base + "?debug=1&model=stickman")
        check("hooks with ?debug=1", call(page, "typeof window.debugHooks") == "object")
        check("last three F3 lines", panel(page)[-3:] == ["debug hooks: on", "Brute held: no", "Ninja held: no"], str(panel(page)[-3:]))

        r = call(page, "window.debugHooks.placeCharacter(5, -3)")
        page.wait_for_timeout(500)
        check("placeCharacter(5, -3)", r == {"ok": True} and line(page, "position") == "x 5.00, z -3.00 body lengths", f"{r} {line(page, 'position')} speed {line(page, 'speed')}")
        check("standing still", line(page, "speed") == "0.00 body lengths/s" and line(page, "on ground") == "yes")

        r = call(page, "window.debugHooks.placeCharacter('finish-platform')")
        page.wait_for_timeout(500)
        check("finish platform", r == {"ok": True} and (line(page, "feet height") or "").startswith("7.2"), f"{line(page, 'feet height')}")

        call(page, "window.debugHooks.placeCharacter(10, 10)")
        r = call(page, "window.debugHooks.aim(90, 0)")
        page.wait_for_timeout(200)
        check("aim(90, 0)", r == {"ok": True} and line(page, "camera") == "90 degrees", str(line(page, "camera")))
        call(page, "window.debugHooks.aim(0, 90)")
        page.wait_for_timeout(200)
        page.screenshot(path=out + "-sky.png")
        call(page, "window.debugHooks.aim(0, -90)")
        page.wait_for_timeout(200)
        page.screenshot(path=out + "-ground.png")

        call(page, "window.debugHooks.aim(0, 0)")
        r = call(page, "[window.debugHooks.placeEnemy('brute', 3), window.debugHooks.holdEnemy('brute', true)]")
        page.wait_for_timeout(500)
        at = line(page, "Brute position")
        page.wait_for_timeout(3000)
        check("held Brute stays put", r == [{"ok": True}, {"ok": True}] and line(page, "Brute held") == "yes" and line(page, "Brute position") == at, f"{at} -> {line(page, 'Brute position')}")
        page.screenshot(path=out + "-held-brute.png")

        r = call(page, "[window.debugHooks.placeEnemy('ninja', 0), window.debugHooks.holdEnemy('ninja', true)]")
        page.wait_for_timeout(300)
        check("Ninja held", r == [{"ok": True}, {"ok": True}] and line(page, "Ninja held") == "yes", str(r))

        bad = call(page, "[window.debugHooks.placeEnemy('dragon', 1), window.debugHooks.placeCharacter(99, 0), window.debugHooks.aim('x', 0)]")
        check("wrong arguments answer ok: false", all(b["ok"] is False and isinstance(b["reason"], str) for b in bad), str(bad))
        browser.close()
    print(f"{sum(results)}/{len(results)} passed")
    sys.exit(0 if all(results) else 1)


main()
