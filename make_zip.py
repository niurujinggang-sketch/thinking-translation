"""Builds the zip to hand out in dist, named by the version in plugin.json."""
import json, os, zipfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
v = json.load(open('plugin/.claude-plugin/plugin.json', encoding='utf-8'))['version']
os.makedirs('dist', exist_ok=True)
z = f'dist/thinking-translation-{v}.zip'
files = ['.claude-plugin/marketplace.json', 'README.md', 'LICENSE', 'install.cmd', 'uninstall.cmd', 'install.ps1', 'install.sh']
for d, _, names in sorted(os.walk('plugin')):
    d = d.replace('\\', '/')
    if '.claude-plugin/types' not in d:
        files += [f'{d}/{n}' for n in sorted(names)]
with zipfile.ZipFile(z, 'w') as out:
    for p in files:
        i = zipfile.ZipInfo('thinking-translation/' + p, (2026, 1, 1, 0, 0, 0))
        i.compress_type, i.create_system = zipfile.ZIP_DEFLATED, 3
        i.external_attr = (0o100755 if p.endswith('.sh') else 0o100644) << 16
        out.writestr(i, open(p, 'rb').read())
print(z, len(files))
