import pytest
from app.services.classification_service import classification_service
P='/api/v1'

def test_health(client):
    c,_=client
    assert c.get(P+'/health').json()['status']=='ok'

@pytest.mark.parametrize('headers',[{}, {'Authorization':'Bearer invalid'}])
def test_unauthorized(client,headers):
    c,_=client
    assert c.get(P+'/auth/me',headers=headers).status_code==401

def test_auth(client,accounts):
    c,_=client
    uid,h=accounts['alice']
    assert c.get(P+'/auth/me',headers=h).json()['id']==uid
    assert c.post(P+'/auth/login',json={'email':'alice@example.com','password':'wrong'}).status_code==401
    assert c.post(P+'/auth/register',json={'email':'alice@example.com','password':'TestOnly2026!','full_name':'Alice'}).status_code==409

def create(c,h):
    r=c.post(P+'/tickets',headers=h,json={'title':'Злам акаунта','text':'Хтось вкрав мій акаунт'})
    assert r.status_code==201,r.text
    return r.json()

def test_ticket_flow(client,accounts):
    c,_=client
    a=accounts['alice'][1]; b=accounts['bob'][1]; op=accounts['operator'][1]
    t=create(c,a); tid=t['id']; path=P+f'/tickets/{tid}'
    assert t['priority']=='critical'
    assert c.get(path,headers=b).status_code==404
    assert c.get(path+'/history',headers=b).status_code==404
    assert c.get(P+'/tickets',headers=b).json()['total']==0
    assert c.get(P+'/tickets',headers=a,params={'search':'Злам','priority':'critical'}).json()['total']==1
    assert c.get(P+'/tickets',headers=op).json()['total']==1
    assert c.patch(path+'/priority',headers=a,json={'code':'low'}).status_code==403
    assert c.patch(path+'/priority',headers=op,json={'code':'low'}).json()['priority']=='low'
    assert c.patch(path+'/status',headers=op,json={'code':'resolved'}).json()['status']=='resolved'
    assert c.patch(path+'/category',headers=op,json={'code':'other'}).json()['category']=='other'
    assert len(c.get(path+'/history',headers=op).json())==3
    r=c.post(path+'/classify',headers=op,json={'apply':False}).json()
    assert r['priority']=='low' and len(r['classification_results'])==2
    r=c.post(path+'/classify',headers=op,json={'apply':True}).json()
    assert r['priority']=='critical' and len(r['classification_results'])==3
    assert c.get(P+'/statistics',headers=b).json()['total']==0
    assert c.get(P+'/statistics',headers=op).json()['total']==1
    assert len(c.get(P+'/categories',headers=a).json())==7

@pytest.mark.parametrize('body',[{'title':' ','text':'abc'},{'title':'a','text':''},{'title':'a'*256,'text':'abc'},{'title':'a','text':'x'*5001}])
def test_validation(client,accounts,body):
    c,_=client
    assert c.post(P+'/tickets',headers=accounts['alice'][1],json=body).status_code==422

def test_admin(client,accounts):
    c,_=client
    uid,h=accounts['alice']; aid,admin=accounts['admin']
    assert c.get(P+'/users',headers=h).status_code==403
    assert c.get(P+'/users',headers=admin).json()['total']==4
    assert c.patch(P+f'/users/{aid}/role',headers=admin,json={'code':'user'}).status_code==409
    assert c.patch(P+f'/users/{aid}/status',headers=admin,json={'is_active':False}).status_code==409
    assert c.patch(P+f'/users/{uid}/role',headers=admin,json={'code':'operator'}).json()['role']=='operator'
    assert c.patch(P+f'/users/{uid}/status',headers=admin,json={'is_active':False}).status_code==200
    assert c.get(P+'/auth/me',headers=h).status_code==401
    assert c.patch(P+f'/users/{uid}/status',headers=admin,json={'is_active':True}).status_code==200
    assert c.get(P+'/auth/me',headers=h).status_code==200

def test_model_failure(client,accounts,monkeypatch):
    c,_=client
    def fail(*args):
        raise RuntimeError('test failure')
    monkeypatch.setattr(classification_service,'analyze',fail)
    t=create(c,accounts['alice'][1]); path=P+f"/tickets/{t['id']}"
    assert t['category'] is None and t['requires_review']
    op=accounts['operator'][1]
    assert c.patch(path+'/review',headers=op).status_code==409
    assert c.patch(path+'/category',headers=op,json={'code':'account_issue'}).status_code==200
    assert c.patch(path+'/review',headers=op).json()['requires_review'] is False
