"""Exercise format boundaries, cover lifecycle and optional stamps in isolation."""
import tempfile,shutil,sys,wave
from pathlib import Path
from io import BytesIO
from PIL import Image
root=Path(__file__).resolve().parents[1]
tmp=tempfile.TemporaryDirectory()
shutil.copy(root/'app.py',tmp.name)
shutil.copytree(root/'static',Path(tmp.name)/'static')
sys.path.insert(0,tmp.name)
from app import app
app.testing=True
client=app.test_client()
def post(op,status=200,**values):
    res=client.post('/api/'+op,headers={'X-Art':'1'},data=values)
    assert res.status_code==status,(op,res.status_code,res.data[:200])
    return res.json
post('register',name='投稿测试',pw='test-only-pass')
buf=BytesIO()
with wave.open(buf,'wb') as wav:
    wav.setparams((1,2,8000,0,'NONE','none'))
    wav.writeframes(bytes(16000))
sound=buf.getvalue()
movie=Path('static/crane.mp4').read_bytes()
photo=Path('static/1.jpg').read_bytes()
def send(k,raw,filename,visual=None,status=200,**fields):
    if visual: fields['visual']=(BytesIO(visual[0]),visual[1])
    body=post('upload',status,kind=k,title='测试',file=(BytesIO(raw),filename),**fields)
    if status==200:return body['works'][0]
for kind,raw,name in [('图片',photo,'1.jpg'),('视频',movie,'1.mp4'),('音频',sound,'1.wav')]:
    w=send(kind,raw,name)
    assert w['kind']==kind and not w['stamped'] and not w['backdrop']
    for wrong in {'图片','视频','音频'}-{kind}:send(wrong,raw,name,status=400)
print('All primary media types and six invalid combinations OK')
files=lambda:set(Path('data/uploads').iterdir())
before=files()
send('图片',photo,'1.jpg',(movie,'1.mp4'),400)
send('视频',movie,'1.mp4',(photo,'1.jpg'),400)
send('音频',sound,'1.wav',(sound,'2.wav'),400)
send('音频',movie,'1.m4a',status=400)
send('音频',sound,'1.wav',(photo,'1.mp4'),400)
assert files()==before
print('Invalid attachments and rollback OK')
for raw,name in [(photo,'still.jpg'),(movie,'film.mp4')]:
    w=send('音频',sound,'song.wav',(raw,name),stamped='1',seal='落款')
    assert w['kind']=='音频' and w['stamped'] and w['seal']=='落款'
    assert post('feed')['works'][0]['cover']==w['cover']
    with client.get(w['cover']) as res:Image.open(BytesIO(res.data)).load()
    if raw==movie:
        with client.get(w['backdrop']) as res:assert res.data==movie
    else:
        assert not w['backdrop']
        with client.get(w['cover']) as res:assert res.data==photo
    with client.get(w['url']) as res:assert res.data==sound
    post('delete',w=w['id'])
    assert files()==before
print('Image and video companions, posters, optional stamps and deletion OK')

item=send('音频',sound,'1.wav',(photo,'a.jpg'))
wid=item['id']
owner=client
client=app.test_client()
fan=post('register',name='读者测试',pw='test-only-pass')
post('edit',403,w=wid,title='越权',descr='')
post('creator',400,author=fan['uid'],active=1)
for active in (1,1,0,1):
    r=post('creator',author=item['author'],active=active)
    assert len(r['creators'])==active
post('like',w=wid)
post('comment',w=wid,body='听见水声')
client=owner
assert post('feed')['stats']['fans']==1
def revise(**kwargs):
    return post('edit',w=wid,title='新作',descr='夜雨',topic='山水',**kwargs)
revise(status=400,file=(BytesIO(photo),'bad.jpg'))
assert post('feed')['works'][0]['title']==item['title']
changed=revise(file=(BytesIO(sound),'new.wav'),visual=(BytesIO(movie),'film.mp4'),stamped='1',seal='山')['works'][0]
assert changed['url']!=item['url'] and changed['backdrop'] and changed['id']==wid and changed['stamped']
assert changed['likes']==1 and changed['comments']==1 and changed['title']=='新作'
changed=revise(removeVisual='1')['works'][0]
assert not changed['backdrop'] and not changed['stamped'] and changed['cover']=='/static/0.jpg'
assert post('creator',author=fan['uid'],active=1)['creators'][0]['author']==fan['uid']
print('Follow, unfollow, no-work profile, author permissions, revisions and retained interactions OK')

# A tab left open on the previous version must not overwrite the replacement.
post('view',w=wid)
post('progress',w=wid,source=item['url'],pos=40,dur=50)
assert post('feed')['works'][0]['pos']==0, 'stale media progress was applied'
post('progress',w=wid,source=changed['url'],pos=0.5,dur=1)
assert post('feed')['works'][0]['pos']==0.5
assert 'error' in revise(source=item['url'])
assert post('feed')['works'][0]['url']==changed['url']
post('authorInfo',400,author=2**64)
post('creator',400,author='invalid',active=1)
post('authorInfo',404,author=88888888)
print('Stale progress, stale edits and invalid author IDs OK')
