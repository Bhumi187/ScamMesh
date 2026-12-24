from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1280,390):
        g=b.new_page(viewport={'width':w,'height':800}); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
        for r in ['','app','app/website','app/exposure','app/relationships','app/history','app/settings','about']:
            g.goto('http://localhost:4173/'+r); g.wait_for_timeout(700)
            o=g.evaluate('document.documentElement.scrollWidth')
            if o>w: print('overflow',w,r,o)
            if r in('','app'): g.screenshot(path=f'/home/claude/{w}{r or "home"}.png')
        print(w,'errors',errs[:2])
