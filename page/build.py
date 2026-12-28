# python3 page/build.py site field-desk.html   puts everything into one file
import hashlib, base64, sys, pathlib, re
kind = sys.argv[1]; out = pathlib.Path(sys.argv[2]); here = pathlib.Path(__file__).parent
js = '\n'.join((here / f).read_text(encoding='utf-8') for f in ('../engine.js', '../storm.js', 'words.js', 'ui.js')); assert '</script' not in js
sha = base64.b64encode(hashlib.sha256(js.encode()).digest()).decode(); font = lambda f: 'data:font/woff2;base64,' + base64.b64encode((here / 'fonts' / f).read_bytes()).decode()
v = {'CSP': f'<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'sha256-{sha}\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">' if kind == 'site' else '', 'ROBOTS': '<meta name="robots" content="noindex">', 'TITLE': 'Field Desk: cut the line, nothing gets lost | Parshwa Panchiwala' if kind == 'site' else 'Field Desk</title>\n<meta name="claude:search" content="Interactive demo of an offline-first field app. A phone on the left, the office as indigo cloth on the right, one red thread between them that you can cut and tie. Hand out head cameras, take them back, send video, pay people, kill the app, and see that nothing gets lost or paid twice. With a test of 300 random days as cross-stitch and a small upload calculator. White, indigo and red."><title hidden>',
     'F_L': font('l.woff2'), 'F_G': font('g.woff2'), 'F_D': font('d.woff2'), 'JS': js}
t = (here / 'page.html').read_text(encoding='utf-8')
for k, x in v.items(): assert '{{' + k + '}}' in t, k; t = t.replace('{{' + k + '}}', x)
t = t.replace('<title hidden></title>', ''); assert not re.search(r'\{\{[A-Z_]+\}\}', t); out.parent.mkdir(parents=True, exist_ok=True); out.write_text(t, encoding='utf-8'); print(out, len(t))
