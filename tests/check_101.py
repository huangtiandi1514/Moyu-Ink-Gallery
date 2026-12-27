"""Run with python tests/check_101.py. Never read or modify the real gallery."""
import shutil,sys,tempfile,time
from pathlib import Path
from io import BytesIO
from PIL import Image
from concurrent.futures import ThreadPoolExecutor

source=Path(__file__).resolve().parents[1]
testdir=tempfile.TemporaryDirectory()
shutil.copy(source/'app.py',testdir.name)
shutil.copytree(source/'static',Path(testdir.name)/'static')
sys.path.insert(0,testdir.name)
from app import app
app.testing=True
def post(c,op,status=200,**fields):
    r=c.post('/api/'+op,data=fields,headers={'X-Art':'1'})
    assert r.status_code==status,(op,r.status_code)
    if status==200:return r.json

a,b=app.test_client(),app.test_client()
def credentials(name):return dict(name=name,pw='test-only-password')
post(a,'feed',401)
for client,name in [(a,'山风'),(b,'听雨')]:
    x=post(client,'register',**credentials(name))
    assert x['first'] and x['me'].isdigit()
    assert not post(client,'topics',topics=['山水','图片'])['first']
assert post(a,'register',**credentials('山风'))['error']
assert post(a,'login',name='山风',pw='wrong-password')['error']
print('Registration, preferences and login OK')
for ext in ['jpeg','png','webp','gif']:
    out=BytesIO()
    Image.new('RGB',(40,24),(64,23,37)).save(out,format=ext)
    raw=out.getvalue()
    if ext=='jpeg':raw=Path('static/1.jpg').read_bytes()
    def image():return (BytesIO(raw),'original.'+ext)
    pic=post(a,'profile',picture=image(),nick='听松')['avatar']
    work=post(a,'upload',file=image(),title='青山')['works'][0]
    for path in (pic,work['url']):
        with b.get(path) as res:
            assert res.status_code==200 and res.data==raw,(ext,len(raw),len(res.data))
            Image.open(BytesIO(res.data)).load()
    with app.test_client().get(pic) as r:assert r.status_code==401
print('Avatar and original bytes identical for JPEG, PNG, WebP, GIF')
before=set(Path('data/uploads').iterdir())
post(a,'upload',400,title='无效印章',file=image(),stamped=1,stampImage='invalid')
post(a,'upload',400,title='无效图片',file=(BytesIO(b'not an image'),'bad.png'))
assert before==set(Path('data/uploads').iterdir())
w=work['id']
post(b,'delete',403,w=w)
assert post(b,'view',w=w)['views']==post(b,'view',w=w)['views']==1
assert post(a,'view',w=w)['views']==2
post(b,'save',w=w)
post(b,'folder',folder='青绿')
assert post(b,'folder',folder='青绿')['error']
assert post(b,'move',folder='青绿',w=w)['works'][0]['folder']=='青绿'
assert post(b,'save',w=w)['works'][0]['folder'] is None
post(b,'follow',w=w)
n=post(b,'comment',body='好看',w=w)['notes'][0]['id']
post(b,'pin',403,w=w,n=n)
assert post(a,'pin',w=w,n=n)['notes'][0]['pinned']
assert post(a,'heart',w=w,n=n)['notes'][0]['hearts']==1
assert post(a,'comment',w=w,n=n,body='谢谢')['notes'][0]['parent']==n
post(a,'delete',w=w)
post(a,'view',404,w=w)
new=post(a,'upload',title='新作',file=image())['works'][0]
assert new['id']>w
assert any(m['k']=='follow' for m in post(b,'feed')['marks'])
print('Delete, share link IDs, comments, permissions and collection folders OK')
post(a,'view',w=3)
post(a,'progress',w=3,pos=7.5,dur=20)
post(a,'progress',400,w=3,pos=8,dur=-1)
def video(c):return next(w for w in post(c,'feed')['works'] if w['id']==3)
assert video(a)['pos']==7.5 and not video(b)['pos']
cookie=b.get_cookie('session').value
def view(_):
    client=app.test_client()
    client.set_cookie('session',cookie)
    return post(client,'view',w=3)['views']
with ThreadPoolExecutor(4) as pool:
    assert list(pool.map(view,range(8)))==[2]*8
with a.session_transaction() as sess:sess['end']=time.time()-1
post(a,'feed',401)
post(a,'login',**credentials('山风'))
assert video(a)['pos']==7.5
post(a,'logout')
post(a,'feed',401)
print('Concurrent unique views, user-specific progress and session expiry OK')

sys.path.insert(0,str(source))
from check_images import audit
assert audit(Path(testdir.name))==0
target=Path('data/uploads')/new['url'].split('/')[-1]
original=target.read_bytes()
target.write_bytes(original[12:])
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    assert audit(Path(testdir.name))==1
assert target.read_bytes()==original[12:]
target.write_bytes(original)
print('Read-only detection of a damaged image OK')
movie=Path('static/crane.mp4').read_bytes()
music=BytesIO()
import wave
with wave.open(music,'wb') as audio:
    audio.setparams((1,2,8000,0,'NONE','not compressed'))
    audio.writeframes(bytes(16000))
for suffix,kind,raw in [('mp4','视频',movie),('wav','音频',music.getvalue())]:
    media=post(b,'upload',file=(BytesIO(raw),'check.'+suffix),title='媒体')['works'][0]
    assert media['kind']==kind
    with b.get(media['url']) as r:assert r.data==raw
    with b.get(media['url'],headers={'Range':'bytes=10-29'}) as r:
        assert r.status_code==206 and r.data==raw[10:30]
print('MP4 and WAV upload, download and range requests OK')
