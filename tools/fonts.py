"""Build the game's two OFL type subsets. Usage: python tools/fonts.py <folder of original TTFs>.
Upstream files: github.com/google/fonts under ofl/notosanssc and ofl/notoserifsc.
Only needed when adding more characters. Pre-built woff2 files ship with the source.
Requires fonttools and brotli. Retain the two original OFL notices in vendor/.
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
import sys, hashlib

root=Path(__file__).resolve().parents[1]
files=[root/'index.html',*sorted((root/'src').glob('*.js')),root/'src/style.css']
text=''.join(p.read_text(encoding='utf-8') for p in files)
chars=sorted(set(''.join(map(chr,range(32,127)))+'\u00a0'+''.join(c for c in text if ord(c)>127 and c.isprintable())+'　…'))
for style,name in [('Sans','KitchenText'),('Serif','KitchenSong')]:
    family='Noto'+style+'SC'
    path=Path(sys.argv[1])/(family+'.ttf')
    if not path.exists():path=Path(sys.argv[1])/(family+'[wght].ttf')
    print(family,hashlib.sha256(path.read_bytes()).hexdigest())
    f=TTFont(path,recalcTimestamp=False)
    cmap=f.getBestCmap()
    print('Characters',len(chars),'using fallback for',repr(''.join(c for c in chars if ord(c) not in cmap)))
    options=subset.Options()
    options.hinting=False
    options.name_IDs=['*']
    options.name_legacy=True
    sub=subset.Subsetter(options=options)
    sub.populate(text=''.join(chars))
    sub.subset(f)
    # Explicitly rename the subset. Keep authorship, license and original URLs.
    table=f['name']
    changes={1:name,2:'Regular',3:name+' 1.0',4:name+' Regular',6:name+'-Regular',16:name,17:'Regular'}
    for record in table.names:
        if record.nameID in changes:
            record.string=changes[record.nameID].encode(record.getEncoding())
    f.flavor='woff2'
    f.save(root/'vendor'/(name+'.woff2'))
