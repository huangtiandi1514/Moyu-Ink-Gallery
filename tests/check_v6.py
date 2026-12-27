import sys,shutil,tempfile,pathlib
source=pathlib.Path(__file__).resolve().parents[1]
probe=tempfile.TemporaryDirectory()
shutil.copy(source/"app.py",probe.name)
shutil.copytree(source/"static",pathlib.Path(probe.name)/"static")
sys.path.insert(0,probe.name)
from app import app
import time
def account(n):
 c=app.test_client()
 def post(op,code=200,**d):
  r=c.post('/api/'+op,data=d,headers={'X-Art':'1'})
  assert r.status_code==code,(op,r.status_code,r.data[:100])
  return r.json
 post('register',name=n,pw='12345678')
 return post
a=account('山水');b=account('无名')
w=a('upload',title='山河',file=(open('static/1.jpg','rb'),'a.jpg'),seal='山河',sx=32,sy=65,stamped=1)['works'][0];i=w['id']
assert w['sx']==32
def create(k,**p):return a('create6',kind=k,**p)['records'][-1]
assert create('scroll',work=i)['work']==i
assert create('album',ids=str(i),text='画册')['ids']==[i]
other=b('create6',kind='album',ids=str(i),text='选集')['records'][-1]
assert other['ids']==[i]
a('create6',kind='album',record=other['id'],ids=str(i),text='越权',code=403)
b('create6',kind='album',ids='',text='空画册',code=400)
b('create6',kind='album',ids=str(i),text='  ',code=400)
for op,key in [('save','saves'),('like','likes')]:
 for expected in [1,0,1,0]:
  assert next(w for w in b(op,w=i)['works'] if w['id']==i)[key]==expected

assert create('lamp',anon='1',text='匿名')['uid']==0
future=create('lamp',text='未来',until=int(time.time()*1000+300000))
b('create6',kind='response',ref=future['id'],text='提前',code=403)
assert create('stamp',text='印章',angle=58)['angle']==58
assert create('mood',text='平静')['text']=='平静'
assert not any(x.get('text')=='未来' or x['k'] in ['stamp','mood'] for x in b('feed')['records'])
assert b('comment',w=i,px=3100,py=6100,body='细节')['notes'][0]['anchor']=='3100,6100'
assert a('unread')['unread'] and not b('unread')['unread']
first=a('feed')['inbox'][0]
uid=first['recipient']
b('seen',uid=uid,through=first['id'],code=403)
assert not a('seen',uid=uid,through=first['id'])['unread']
assert a('feed')['inbox'][0]['seen']
b('like',w=i)
assert a('unread')['unread']
assert a('seen',uid=uid,through=first['id'])['unread']
assert not a('seen',uid=uid,through=a('feed')['inbox'][0]['id'])['unread']
t=b('comment',w=3,timed=1,pos=8.5,body='时刻')['notes'][0];assert t['anchor']=='time' and t['pos']==8.5
assert not any(x['k'] in ['album','scroll'] for x in a('delete',w=i)['records'])
print('API OK')

# Image seals can be stored without text. Reject invalid content.
from PIL import Image
from io import BytesIO
from base64 import b64encode
buf=BytesIO()
Image.new('RGBA',(32,64),(250,33,0,128)).save(buf,format='PNG')
src='data:image/png;base64,'+b64encode(buf.getvalue()).decode()
assert create('stamp',stampImage=src,text='')['stampImage'].startswith('data:image/png;base64,')
a('create6',kind='stamp',stampImage='data:image/png;base64,ZmFrZQ==',code=400)
a('create6',kind='stamp',stampImage='data:image/svg+xml;base64,ZmFrZQ==',code=400)
a('create6',kind='garden',code=400)
img=a('upload',title='自定义图章',file=(open('static/1.jpg','rb'),'a.jpg'),seal='',stampImage=src,stamped=1)['works'][0]
assert img['stampImage'].startswith('data:image/png;base64,')
assert b('feed')['works'][0]['stampImage']==img['stampImage']
print('PNG stamps verified')
