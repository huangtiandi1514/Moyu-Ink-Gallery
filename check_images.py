"""Read-only audit of SQLite gallery images. Does not start the app or modify files."""
from pathlib import Path
import sqlite3
from contextlib import closing
from PIL import Image

def audit(root):
    database=root/'data'/'art.db'
    if not database.exists():
        print('没有找到本地数据库，尚无图片可以检查。')
        return 0
    with closing(sqlite3.connect(database.resolve().as_uri()+'?mode=ro',uri=True)) as con:
        files=list(con.execute("select '作品',id,title,url from art where kind='图片' and url like '/media/%'"))
        files+=list(con.execute("select '头像',id,coalesce(nick,name),avatar from users where avatar like '/media/%'"))
    errors=0
    for kind,num,label,url in files:
        path=root/'data'/'uploads'/Path(url).name
        try:
            with Image.open(path) as im:im.verify()
            with Image.open(path) as im:im.load()
        except (OSError,ValueError,SyntaxError,Image.DecompressionBombError) as error:
            errors+=1
            print(f'{kind} {num} {label!r}  {path.name}  {error}')
    print(f'检查了 {len(files)} 项，发现 {errors} 项异常。没有修改任何文件。')
    return errors

if __name__=='__main__':
    raise SystemExit(bool(audit(Path(__file__).resolve().parent)))
