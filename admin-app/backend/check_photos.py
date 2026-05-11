import sqlite3
db='C:/xampp/htdocs/Dossier Admin/custom-frame/custom_frame.db'
conn=sqlite3.connect(db)
conn.row_factory=sqlite3.Row
c=conn.cursor()
order=c.execute("SELECT * FROM [order] WHERE order_code='ORD-FAAMCEBA'").fetchone()
print('Order:', dict(order) if order else None)
if order:
    items=c.execute("SELECT * FROM orderitem WHERE order_id=?", (order['id'],)).fetchall()
    print('Items:', [dict(i) for i in items])
    photos=[dict(p) for item in items for p in c.execute("SELECT * FROM clientphoto WHERE order_item_id=?", (item['id'],)).fetchall()]
    print('ClientPhotos:', photos)
    
    # Check if there's any Project linked
    projects = c.execute("SELECT * FROM project WHERE user_id=?", (order['user_id'],)).fetchall()
    print('Projects for user:', [dict(p) for p in projects])
    if projects:
        project_photos = [dict(p) for proj in projects for p in c.execute("SELECT * FROM projectphoto WHERE project_id=?", (proj['id'],)).fetchall()]
        print('ProjectPhotos:', project_photos)
