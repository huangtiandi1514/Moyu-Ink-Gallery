import json
from flask import Flask,request,g,session,abort,send_from_directory
from werkzeug.security import generate_password_hash,check_password_hash
from pathlib import Path
from secrets import token_hex,randbelow
import sqlite3,time,os,webbrowser,threading
from PIL import Image
import av

os.chdir(Path(__file__).parent)
app=Flask(__name__)
app.config.update(MAX_CONTENT_LENGTH=256*1024**2,SESSION_COOKIE_SAMESITE='Strict',SESSION_REFRESH_EACH_REQUEST=False,PERMANENT_SESSION_LIFETIME=86400)
data=Path('data')
data.mkdir(exist_ok=True)
key=data/'key'
if not key.exists():key.write_text(token_hex(32))
app.secret_key=key.read_text()

def db():
    if 'db' not in g:
        g.db=sqlite3.connect(data/'art.db',timeout=15)
        g.db.row_factory=sqlite3.Row
    return g.db

@app.teardown_appcontext
def close(error):
    if 'db' in g:g.db.close()
    for path in g.get('pending_media',[]):path.unlink(missing_ok=True)

def query(sql,*args):return db().execute(sql,args)
def rows(sql,*args):return [dict(x) for x in query(sql,*args)]
with app.app_context():
    db().executescript("""
    create table if not exists users(id integer primary key,name text unique,pw text);
    create table if not exists art(id integer primary key,author int,title text,descr text,kind text,url text,cover text,views int default 0);
    create table if not exists mark(uid int,w int,k text,primary key(uid,w,k));
    create table if not exists history(uid int,w int,stamp real,pos real default 0,dur real default 0,primary key(uid,w));
    create table if not exists notes(id integer primary key,uid int,w int,k text,body text,pos real);
    """)
    if not query('select 1 from users').fetchone():
        for n in ['山野客','林见青','听雪','南枝']:query('insert into users(name) values(?)',n)
        for i,t in enumerate(['云山归舟','千里青绿','芦汀双鹤','枫落古刹','月下江南','莲池游鱼','竹林听风']):
            img=f'/static/{i}.jpg'
            v=i==2
            query('insert into art(author,title,descr,kind,url,cover) values(?,?,?,?,?,?)',1+i%4,t,['一叶轻舟入远山，半江烟雨半江晴。','山色空蒙，青绿入画。','白鹤翩然，秋水无声。','一树秋红藏古寺。','一轮明月照水乡。','荷影轻摇，锦鲤相随。','竹深人静，风过留声。'][i],'视频' if v else '图片','/static/crane.mp4' if v else img,img)
        db().commit()

@app.after_request
def headers(r):
    r.headers['X-Content-Type-Options']='nosniff'
    r.headers['Content-Security-Policy']="default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'"
    if not request.path.startswith('/static/'):r.headers['Cache-Control']='private,no-store'
    return r

@app.get('/')
def home():return app.send_static_file('index.html')

def current():
    if time.time()>=session.get('end',0):abort(401)
    return session['uid']

@app.get('/media/<name>')
def media(name):
    current()
    if '.' not in name:abort(404)
    if name=='art.db':abort(404)
    return send_from_directory(data/'uploads',name)

TOPICS=['山水','花鸟','古建','人文','夜景','国风音乐','视频','图片']
with app.app_context():
    for table,fields in [('users',['nick','avatar','bio','topics']),('art',['topic'])]:
        existing={r['name'] for r in query(f'pragma table_info({table})')}
        for field in fields:
            if field not in existing:
                query(f'alter table {table} add column {field} text')
    for i,t in enumerate(['山水','山水','花鸟','古建','夜景','花鸟','人文'],1):
        query('update art set topic=? where id=? and topic is null',t,i)
    db().commit()

with app.app_context():
    # Keep old shared links from pointing to another work after deletion.
    query('create table if not exists work_ids(id integer primary key autoincrement)')
    query('insert or ignore into work_ids select id from art')
    query('create index if not exists notes_work on notes(w)')
    query('create index if not exists marks_work on mark(w,k)')
    query('create index if not exists history_work on history(w)')
    query('update art set views=(select count(*) from history where w=art.id)')
    query("update notes set k='comment' where k='dan'")
    db().commit()

with app.app_context():
    for table, fields in {'users':['design text','seal text','skin integer default 0','reverse integer default 0'],
                          'art':['backdrop text','impression text','featured integer default 0','stamped integer default 0'],
                          'notes':['parent integer','pinned integer default 0']}.items():
        existing={r['name'] for r in query('pragma table_info('+table+')')}
        for field in fields:
            if field.split()[0] not in existing:query('alter table '+table+' add column '+field)
    db().executescript("""
    create table if not exists inbox(id integer primary key, recipient int, actor int, msg text, w int, seen int default 0);
    create index if not exists unread_by_user on inbox(recipient,seen);
    create table if not exists hearts(uid int,n int,primary key(uid,n));
    create table if not exists shelf(uid int,w int,folder text,primary key(uid,w));
    create table if not exists folders(uid int,label text,primary key(uid,label));
    create table if not exists days(uid int,day text,primary key(uid,day));
    """)

with app.app_context():
    db().executescript("""
    create table if not exists creations(id integer primary key autoincrement,uid int,k text,payload text);
    create index if not exists creation_type on creations(k,uid);
    """)
    if not any(x['name']=='anchor' for x in query('pragma table_info(notes)')):
        query('alter table notes add column anchor text')
    db().commit()

def records(u):
    items=[]
    for r in rows("""select creations.*,coalesce(nick,name) name from creations join users on uid=users.id
        where k not in ('garden','guest') and (uid=? or k not in ('stamp','favorite','mood')) order by creations.id""",u):
        x=json.loads(r.pop('payload'))
        if r['k']=='lamp':
            if x['until']>time.time()*1000 and r['uid']!=u:continue
            if x['anon']:
                r.update(name='匿名旅人',uid=0)
        items.append({**x,**r})
    return items

def create6(u,d):
    k=d['kind']
    i=d.get('record',0,type=int)
    text=d.get('text','').strip()[:240]
    w=d.get('work',0,type=int)
    ref=d.get('ref',0,type=int)
    if w:
        art=query('select * from art where id=?',w).fetchone()
        if not art:abort(404)
    if k=='remove':
        query("delete from creations where uid=? and id=? and k in ('stamp','album','favorite','scroll')",u,i)
        db().commit()
        return feed(u)
    if k=='stamp':
        if not text and not d.get('stampImage'):abort(400)
        x=dict(design(d),seal=text[:4])
    elif k=='album':
        raw=d.get('ids','').split(',')
        if not text or len(raw)>100 or any(not v.isdecimal() or len(v)>18 for v in raw):abort(400)
        ids=list(dict.fromkeys(map(int,raw)))
        if i and not query("select 1 from creations where id=? and k='album' and uid=?",i,u).fetchone():abort(403)
        # Albums reference existing gallery works. Ownership and edit rights stay with the artist.
        if any(not query('select 1 from art where id=?',a).fetchone() for a in ids):
            return {'error':'有作品已下架，请刷新后重新选择'}
        x=dict(text=text[:35],ids=ids)
    elif k=='lamp':
        if not text and not w:abort(400)
        x=dict(text=text,work=w,anon=d.get('anon')=='1',until=max(0,min(4102444800000,d.get('until',0,type=int))))
    elif k in ('response','favorite'):
        lamp=query("select * from creations where id=? and k='lamp'",ref).fetchone()
        if not lamp or json.loads(lamp['payload'])['until']>time.time()*1000:abort(403)
        if k=='response' and not text:abort(400)
        if k=='favorite' and query("select 1 from creations where uid=? and k=? and json_extract(payload,'$.ref')=?",u,k,ref).fetchone():
            return feed(u)
        x=dict(text=text,ref=ref)
    elif k=='scroll':
        if not w or art['author']!=u or art['kind']!='图片':abort(403)
        if query("select id from creations where k='scroll' and uid=? and json_extract(payload,'$.work')=?",u,w).fetchone():return {'error':'这幅作品已加入长卷'}
        x=dict(work=w,year=time.gmtime(time.time()+28800).tm_year)
    elif k=='mood':
        x=dict(text=text[:8])
    else:abort(400)
    if k=='mood':query('delete from creations where uid=? and k=?',u,k)
    if i and k=='album':
        if not query('update creations set payload=? where uid=? and id=? and k=?',json.dumps(x),u,i,k).rowcount:abort(403)
    else:query('insert into creations(uid,k,payload) values(?,?,?)',u,k,json.dumps(x))
    db().commit()
    return feed(u)

def clear_work(w):
    for r in rows("select * from creations where k in ('lamp','scroll','album')"):
        p=json.loads(r['payload'])
        if w in p.get('ids',[]):p['ids'].remove(w)
        elif p.get('work')==w:p['work']=0
        else:continue
        if r['k']=='scroll' or p.get('ids')==[]:query('delete from creations where id=?',r['id'])
        else:query('update creations set payload=? where id=?',json.dumps(p),r['id'])

def design(d):
    import io,base64
    src=d.get('stampImage','')
    if src:
        if len(src)>390000 or not src.startswith('data:image/png;base64,'):abort(400)
        try:
            with Image.open(io.BytesIO(base64.b64decode(src.split(',',1)[1],validate=True))) as im:
                if im.format!='PNG' or max(im.size)>256 or im.is_animated:raise ValueError
                buf=io.BytesIO()
                im.convert('RGBA').save(buf,'PNG')
                src='data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()
        except Exception:abort(400)
    return dict(stampImage=src,**{key:d.get(key,default,type=int)%limit for key,limit,default in
            [('ink',5,0),('cut',6,0),('corner',4,0),('scale',3,1),('reverse',2,0),('sx',102,101),('sy',102,101),('angle',91,45),('alpha',101,100)]})

def freeze(w,u,d):
    if d.get('stamped')!='1':return
    if 'seal' in d or d.get('stampImage'):
        style=dict(design(d),seal=d.get('seal','').strip()[:4])
        if not style['seal'] and not style['stampImage']:abort(400)
    else:
        a=query('select seal,reverse,design from users where id=?',u).fetchone()
        style=dict(json.loads(a['design'] or '{}'),seal=a['seal'],reverse=a['reverse'])
    query('update art set impression=? where id=?',json.dumps(style),w)

with app.app_context():
    for item in rows("select id,author from art where stamped=1 and impression is null"):
        freeze(item['id'],item['author'],{'stamped':'1'})
    db().commit()

def notify(dest,u,msg,w):
    if dest!=u:query('insert into inbox(recipient,actor,msg,w) values(?,?,?,?)',dest,u,msg,w)

def audio_visual(visual):
    if not visual:return '/static/0.jpg',None
    poster=[]
    vt,source=upload(visual,('图片','视频'),poster)
    if vt=='图片':return source,None
    path,cover=media_path('jpg')
    poster[0].save(path,quality=88)
    return cover,source

def studio(op,u,d):
    if op=='decor':
        query('update users set design=? where id=?',json.dumps(design(d)),u)
        query('update users set skin=?,seal=?,reverse=? where id=?',d.get('skin',0,type=int)%7,d.get('seal','').strip()[:4],design(d)['reverse'],u)
    if op in ('folder','move','dropfolder'):
        f=d.get('folder','').strip()[:18]
        if op=='folder' and (not f or f=='*' or len(d.get('folder','').strip())>18):
            return {'error':'收藏夹名称需为 1 至 18 字，不能使用 *'}
        if op=='dropfolder':
            query('delete from shelf where uid=? and folder=?',u,f)
            query('delete from folders where uid=? and label=?',u,f)
        elif op=='folder':
            if not query('insert or ignore into folders values(?,?)',u,f).rowcount:return {'error':'收藏夹名称已存在'}
        elif op=='move':
            if f and not query('select 1 from folders where uid=? and label=?',u,f).fetchone():abort(400)
            query("insert or replace into shelf select uid,w,? from mark where uid=? and w=? and k='save'",f,u,d['w'])
    if op in ('edit','delete','feature'):
        w=d.get('w',type=int)
        a=query('select * from art where id=? and author=?',w,u).fetchone()
        if not a:abort(403)
        if op=='feature':
            query('update art set featured=0 where author=?',u)
            query('update art set featured=? where id=?',1-a['featured'],w)
        if op=='edit':
            if 'source' in d and d['source']!=a['url']:
                return {'error':'原文件已被替换，请刷新后重新编辑'}
            if not d['title'].strip():return {'error':'请填写作品名称'}
            query('update art set title=?,descr=?,topic=?,stamped=? where id=?',d['title'].strip()[:60] or a['title'],d['descr'][:500],d.get('topic','')[:20],int(d.get('stamped')=='1'),w)
            freeze(w,u,d)
            if set(request.files)-{'file','visual'} or any(len(request.files.getlist(key))>1 for key in request.files):abort(400)
            main,visual=request.files.get('file'),request.files.get('visual')
            url,cover,backdrop=a['url'],a['cover'],a['backdrop']
            if main:
                _,url=upload(main,[a['kind']])
                cover=url if a['kind']=='图片' else '/static/0.jpg' if a['kind']=='视频' else cover
                query('update history set pos=0,dur=0 where w=?',w)
            if visual or d.get('removeVisual')=='1':
                if a['kind']!='音频':abort(400)
                cover,backdrop=audio_visual(visual)
            query('update art set url=?,cover=?,backdrop=? where id=?',url,cover,backdrop,w)
            db().commit()
            g.pop('pending_media',None)
            for old in {a['url'],a['cover'],a['backdrop']}-{url,cover,backdrop}:
                if old and old.startswith('/media/'):
                    (data/'uploads'/Path(old).name).unlink(missing_ok=True)
        if op=='delete':
            clear_work(w)
            query('delete from hearts where n in (select id from notes where w=?)',w)
            for t in ['notes','history','shelf','inbox']:query('delete from '+t+' where w=?',w)
            query("delete from mark where w=? and k!='follow'",w)
            query('delete from art where id=?',w)
            db().commit()
            for url in {a['url'],a['cover'],a['backdrop']}:
                if url and url.startswith('/media/'):
                    (data/'uploads'/Path(url).name).unlink(missing_ok=True)
    db().commit()
    return feed(u)

def stats(u):
    return dict(fans=query("select count(*) from mark where k='follow' and w=?",u).fetchone()[0],
        days=query('select count(*) from days where uid=?',u).fetchone()[0],
        visitors=query('select count(distinct uid) from history join art on w=id where author=?',u).fetchone()[0],
        trend=rows("""select date(stamp,'unixepoch','+8 hours') day,count(*) total from history join art on w=id
            where author=? group by day order by day desc limit 31""",u))

def recommend(result,u):
    # 同一用户的重复点击只计算一次偏好，按题材和媒介分别累积
    from collections import Counter
    from math import log1p
    prefs=Counter({t:7 for t in result['topics']})
    marks={(r['w'],r['k']) for r in result['marks']}
    peers=dict(query("""with similar as (
        select distinct b.uid from mark a join mark b on a.w=b.w
        where a.uid=? and b.uid!=? and a.k in ('save','like','track')
        and b.k in ('save','like','track'))
        select w,count(distinct uid) from mark join similar using(uid)
        where k in ('save','like','track') group by w""",u,u))
    comments=dict(query('select w,count(*) from notes where uid=? group by w',u))
    for w in result['works']:
        i=w['id']
        weight=sum(v for k,v in [('like',2),('save',3),('track',3)] if (i,k) in marks)
        weight+=.5*bool(w['stamp'])+min(1,comments.get(i,0))
        if w['dur']:weight+=min(1,w['pos']/w['dur'])
        prefs[w['topic']]+=weight
        prefs[w['kind']]+=weight*.3
    def score(w):
        i=w['id']
        return (prefs[w['topic']]+prefs[w['kind']]+3*((w['author'],'follow') in marks)
            +2*log1p(peers.get(i,0))+.35*log1p(w['likes']*4+w['saves']*3+w['views'])
            -2*bool(w['stamp']),i)
    result['ranking']=[w['id'] for w in sorted(result['works'],key=score,reverse=True)]
    return result

def feed(u):
    query("insert or ignore into days values(?,date('now','+8 hours'))",u)
    db().commit()
    g.pop('pending_media',None)
    a=query('select * from users where id=?',u).fetchone()
    result=recommend(dict(me=a['nick'] or a['name'],uid=u,avatar=a['avatar'],bio=a['bio'],
        stats=stats(u),skin=a['skin'],seal=a['seal'],reverse=a['reverse'],
        folders=[r[0] for r in query('select label from folders where uid=?',u)],
        inbox=rows('select inbox.*,coalesce(nick,name) name from inbox join users on actor=users.id where recipient=? order by inbox.id desc limit 100',u),
        first=a['topics'] is None,topics=(a['topics'] or '').split(','),categories=TOPICS,
        works=rows("""select art.*,coalesce(users.nick,users.name) name,users.avatar,users.skin,users.bio,users.design,users.seal,users.reverse,
        (select count(*) from notes where w=art.id) comments,
        (select folder from shelf where uid=? and w=art.id) folder,h.stamp,h.pos,h.dur,
        (select count(*) from mark where w=art.id and k='like') likes,
        (select count(*) from mark where w=art.id and k='save') saves
        from art join users on author=users.id left join history h on h.w=art.id and h.uid=? order by art.id desc""",u,u),
        marks=rows('select w,k from mark where uid=?',u)),u)

    result['creators']=rows("select users.id author,coalesce(nick,name) name from users join mark on users.id=mark.w where mark.uid=? and mark.k='follow'",u)
    result['records']=records(u)
    result.update(json.loads(a['design'] or '{}'))
    for art in result['works']:
        defaults=dict(json.loads(art.pop('design') or '{}'),seal=art['seal'],reverse=art['reverse'])
        art['profileSeal']=defaults
        frozen=art.pop('impression')
        art.update(json.loads(frozen) if frozen and art['stamped'] else defaults)
    return result

def media_path(ext):
    folder=data/'uploads'
    folder.mkdir(exist_ok=True)
    path=folder/(token_hex(16)+'.'+ext)
    g.setdefault('pending_media',[]).append(path)
    return path,'/media/'+path.name

def upload(f,allowed=('图片',),poster=None):
    ext=f.filename.lower().split('.')[-1]
    kind=('图片' if ext in ('jpg','jpeg','png','gif','webp') else
          '视频' if ext in ('mp4','webm') else '音频')
    if kind not in allowed:abort(400)
    if ext in 'jpg jpeg png gif webp'.split():
        try:
            with Image.open(f) as im:
                if im.format.lower()!=('jpeg' if ext=='jpg' else ext):raise ValueError
                im.verify()
        except Exception:abort(400)
        kind='图片'
    else:
        formats={'mp4':'mov','webm':'matroska','mp3':'mp3','wav':'wav','ogg':'ogg','flac':'flac','m4a':'mov'}
        if ext not in formats:abort(400)
        try:
            # Inspect actual tracks, excluding embedded album art.
            with av.open(f.stream,format=formats[ext],options={'protocol_whitelist':'file'}) as media:
                videos=[v for v in media.streams.video if not v.disposition & av.stream.Disposition.attached_pic]
                if bool(videos)!=(kind=='视频'):raise ValueError
                stream=videos[0] if videos else media.streams.audio[0]
                frame=next(media.decode(stream))
                if videos and poster is not None:
                    image=frame.to_image()
                    image.thumbnail((1280,1280))
                    poster.append(image)
        except (ValueError,IndexError,StopIteration,OSError,av.error.FFmpegError):abort(400)
    path,url=media_path(ext)
    f.seek(0)
    f.save(path)
    return kind,url

@app.post('/api/<op>')
def api(op):
    if request.headers.get('X-Art')!='1':abort(403)
    d=request.form
    for keyname in ('w','record','ref','work','n','through'):
        if keyname in d and not 0<=d.get(keyname,0,type=int)<2**63:abort(400)
    if op=='logout':
        session.clear()
        return {}
    if op in ('login','register'):
        n=d['name'].strip()
        p=d['pw']
        if not 2<=len(n)<=20 or not 8<=len(p)<=128:return {'error':'用户名 2–20 字，密码 8–128 位'}
        if op=='register':
            try:
                nick=str(10000000+randbelow(90000000))
                while query('select 1 from users where coalesce(nick,name)=?',nick).fetchone():
                    nick=str(10000000+randbelow(90000000))
                query('insert into users(name,pw,nick) values(?,?,?)',n,generate_password_hash(p),nick)
            except sqlite3.IntegrityError:return {'error':'该用户名已被使用'}
        a=query('select * from users where name=?',n).fetchone()
        if not a or not a['pw'] or not check_password_hash(a['pw'],p):return {'error':'用户名或密码错误'}
    if op=='profile':
        uid=current()
        nick=d.get('nick','').strip()
        if nick:
            if len(nick)>20:return {'error':'昵称最多 20 字'}
            query('update users set nick=? where id=?',nick,uid)
        if 'bio' in d:
            query('update users set bio=? where id=?',d.get('bio','').strip()[:120],uid)
        picture=request.files.get('picture')
        preset=d.get('preset','')
        if picture:
            if picture.filename.lower().split('.')[-1] not in ('jpg','jpeg','png','webp','gif'):
                return {'error':'请选择图片头像'}
            preset=upload(picture)[1]
        elif preset:
            if preset not in [f'/static/{i}.jpg' for i in range(7)]:abort(400)
        if preset:query('update users set avatar=? where id=?',preset,uid)
    if op in ('login','register'):
        session.clear()
        session.permanent=True
        session.update(uid=a['id'],end=time.time()+86400)
    u=current()
    if op=='create6':
        query('begin immediate')
        return create6(u,d)
    if op in ('unread','seen'):
        if op=='seen':
            if d.get('uid',type=int)!=u:abort(403)
            query('update inbox set seen=1 where recipient=? and id<=? and seen=0',u,d.get('through',0,type=int))
            db().commit()
        return dict(uid=u,unread=bool(query('select 1 from inbox where recipient=? and seen=0 limit 1',u).fetchone()))
    if op in ('decor','folder','move','dropfolder','edit','delete','feature'):
        query('begin immediate')
        return studio(op,u,d)
    if op in ('creator','authorInfo'):
        target=d.get('author',type=int)
        if target is None or not 0<target<2**63:abort(400)
        if op=='creator':query('begin immediate')
        person=query('select id,coalesce(nick,name) name,avatar,bio,skin from users where id=?',target).fetchone()
        if not person:abort(404)
        if op=='authorInfo':return dict(person=dict(person))
        if target==u or d.get('active') not in ('0','1'):abort(400)
        if d['active']=='1':
            if query("insert or ignore into mark values(?,?,'follow')",u,target).rowcount:notify(target,u,'关注了你',None)
        else:query("delete from mark where uid=? and w=? and k='follow'",u,target)
        db().commit()
        return feed(u)
    if op=='people':
        term=d.get('q','').strip()[:100]
        if not term:return dict(people=[])
        return dict(people=rows('''select users.id,coalesce(nick,name) name,avatar,count(art.id) total
          from users left join art on art.author=users.id
          where instr(lower(coalesce(nick,name)),lower(?))>0 group by users.id
          order by total desc,users.id''',term))
    if op=='topics':
        chosen=[t for t in TOPICS if t in d.getlist('topics')]
        query('update users set topics=? where id=?',','.join(chosen),u)
    elif op=='upload':
        if d.get('stamped')=='1' and 'seal' in d and not d['seal'].strip() and not d.get('stampImage'):
            return {'error':'请填写印文或上传印章图片'}
        title=d['title'].strip()
        if not title:return {'error':'请填写作品名称'}
        requested=d.get('kind')
        if requested is not None and requested not in ('图片','视频','音频'):abort(400)
        if len(request.files.getlist('file'))!=1 or len(request.files.getlist('visual'))>1:abort(400)
        if set(request.files)-{'file','visual'}:abort(400)
        kind,url=upload(request.files['file'],[requested] if requested else ['图片','视频','音频'])
        cover=url if kind=='图片' else '/static/0.jpg'
        backdrop=None
        visual=request.files.get('visual')
        if visual:
            if kind!='音频':abort(400)
            cover,backdrop=audio_visual(visual)
        work_id=query('insert into work_ids default values').lastrowid
        cur=query('insert into art(id,author,title,descr,kind,url,cover,backdrop,topic) values(?,?,?,?,?,?,?,?,?)',work_id,u,title[:60],d.get('descr','')[:500],kind,url,cover,backdrop,d.get('topic') if d.get('topic') in TOPICS[:6] else None)
        freeze(cur.lastrowid,u,d)
        if d.get('stamped')=='1':query('update art set stamped=1 where id=?',cur.lastrowid)
        query("insert into inbox(recipient,actor,msg,w) select uid,?, '发布了新作品',? from mark where k='follow' and w=?",u,cur.lastrowid,u)
    elif op not in ('feed' ,'register','login','profile'):
        if op not in ('view','comment','notes','heart','pin','like','save','follow','track','hide','progress'):abort(404)
        if op!='notes':query('begin immediate')
        w=d.get('w',type=int)
        a=query('select * from art where id=?',w).fetchone()
        if not a:abort(404)
        n=d.get('n',type=int)
        note=query('select * from notes where id=? and w=?',n,w).fetchone()
        if op in ('heart','pin'):
            if not note:abort(404)
            if op=='pin':
                if a['author']!=u:abort(403)
                query('update notes set pinned=0 where w=?',w)
                query('update notes set pinned=? where id=?',1-note['pinned'],n)
            elif not query('delete from hearts where uid=? and n=?',u,n).rowcount:
                query('insert into hearts values(?,?)',u,n)
                notify(note['uid'],u,'赞了你的评论',w)
        pos=max(0,min(1e7,d.get('pos',0,type=float)))
        if op=='view':
            if query('insert or ignore into history(uid,w,stamp) values(?,?,?)',u,w,time.time()).rowcount:
                query('update art set views=views+1 where id=?',w)
        elif op=='progress':
            if 'source' in d and d['source']!=a['url']:return {'stale':True}
            dur=d.get('dur',0,type=float)
            if a['kind']=='图片' or not 0<dur<=1e7:abort(400)
            query('update history set pos=?,dur=? where uid=? and w=?',min(pos,dur),dur,u,w)
            db().commit()
            return {}
        elif op=='comment':
            body=d['body'].strip()
            if not body:abort(400)
            anchor=None
            if a['kind']=='图片' and 'px' in d:
                anchor=','.join(str(max(0,min(10000,d.get(key,0,type=int)))) for key in ('px','py'))
            if a['kind']!='图片' and d.get('timed')=='1':anchor='time'
            query('insert into notes(uid,w,k,body,pos,parent,anchor) values(?,?,?,?,?,?,?)',u,w,op,body[:500],pos,n if note else None,anchor)
            notify(a['author'],u,'评论了你的作品',w)
            if note and note['uid']!=a['author']:notify(note['uid'],u,'回复了你的评论',w)
        elif op in ('like','save','follow','track','hide'):
            target=a['author'] if op=='follow' else w
            if op=='follow' and target==u:abort(400)
            if not query('delete from mark where uid=? and w=? and k=?',u,target,op).rowcount:
                query('insert or ignore into mark values(?,?,?)',u,target,op)
                if op!='hide':notify(a['author'],u,dict(like='赞了你的作品',save='收藏了你的作品',follow='关注了你',track='关注了你的作品')[op],w)
            elif op=='save':query('delete from shelf where uid=? and w=?',u,w)
        if op in ('view','comment','notes','heart','pin'):
            db().commit()
            return dict(views=query("select views from art where id=?",w).fetchone()[0],notes=rows('select notes.*,(select count(*) from hearts where n=notes.id) hearts,exists(select 1 from hearts where n=notes.id and uid=?) liked,coalesce(nick,name) name,avatar from notes join users on uid=users.id where w=? order by notes.id desc',u,w))
    db().commit()
    g.pop('pending_media',None)
    return feed(u)

if __name__=='__main__':
    threading.Timer(1.5,lambda:webbrowser.open('http://127.0.0.1:5080')).start()
    app.run(port=5080)
