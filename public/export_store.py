"""GoalPOS V5 product-only export. Run beside shop.db using runtime/python.exe."""
import sqlite3, json, html, base64
from urllib.parse import quote
from pathlib import Path
from datetime import datetime

def export(folder):
    db = sqlite3.connect((folder/'shop.db').as_uri()+'?mode=ro', uri=True)
    try:
        db.execute('BEGIN')
        products = json.loads(db.execute('SELECT data FROM shop').fetchone()[0])['p']
        if not products:
            raise ValueError('No products in shop.db')
        path = folder / datetime.now().strftime('GoalPOS-Store-%Y%m%d-%H%M%S.html')
        with path.open('x', encoding='utf-8') as out:
            out.write('<!doctype html><meta charset="utf-8"><title>GoalPOS Store</title><h1>Store products</h1>')
            out.write(str(len(products))+' items<!--GOAL-STORE-1-->')
            for code, p in products.items():
                info = dict(itemCode=code,en=p['name'],si=p.get('alias',''),unit=p['unit'],
                            qty=p['stock']/1000,price=p['price']/100)
                out.write('<article data-lcs="'+quote(json.dumps(info,ensure_ascii=False),safe='')+'">')
                if p.get('photo'):
                    data = db.execute('SELECT data FROM photos WHERE code=?',(code,)).fetchone()[0]
                    out.write('<img alt="" src="data:image/jpeg;base64,'+base64.b64encode(data).decode()+'">')
                out.write('<div>'+html.escape(f"{code} · {info['en']} {info['si']} · Rs. {info['price']:.2f} · {info['qty']} {info['unit']}")+'</div></article>')
            out.write('<!--GOAL-END--><style>body{font:16px system-ui}article{display:flex;gap:1em;align-items:center;padding:1em;border-bottom:1px solid #ddd}img{width:72px}</style>')
        return path
    finally:
        db.close()

if __name__ == '__main__':
    print(export(Path(__file__).resolve().parent))
