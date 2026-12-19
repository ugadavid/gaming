"""Trois comptes jetables. API locale et base de test uniquement."""
from secrets import token_hex
from recette import call

def main():
    assert call('health')['gaming']==21
    track=dict(board='solar',rule='survival')
    goal=dict(**track,points=120000,id=token_hex(16))
    call('arenaPost',goal,401)
    call('arenaRank',board='perso',rule='classic',expected=422)
    call('arenaRank',scope='friends',expected=401,**track)
    users=[]
    def create():
        name='Nova'+token_hex(4)
        password=token_hex(13)
        token=call('register',dict(handle=name,password=password),201)['token']
        users.append((token,password))
        return name,token
    def link(token,handle,op,status=200,**opts):
        return call('arenaLink',dict(handle=handle,op=op,**opts),status,token=token)
    try:
        (na,a),(nb,b),(_,c)=[create() for _ in range(3)]
        link(a,na,'invite',422)
        link(a,nb,'invite')
        link(a,nb,'invite',409)
        link(a,nb,'accept',409)
        assert call('arenaSocial',token=b)['items'][0]['sent']==0
        call('arenaPost',dict(goal,points=-1),422,token=a)
        call('arenaPost',dict(goal,account=nb),token=a)
        call('arenaPost',goal,token=a)
        call('arenaPost',goal,409,token=b)
        link(a,nb,'challenge',403,run=goal['id'])
        link(b,na,'accept')
        link(b,na,'challenge',404,run=goal['id'])
        link(a,nb,'challenge',run=goal['id'])
        link(a,nb,'challenge',409,run=goal['id'])
        d=call('arenaDuels',token=b)['items'][0]
        assert d['state']=='open' and d['points']==120000 and not d['hosting']
        assert not call('arenaDuels',token=c)['items']
        call('arenaClose',dict(id=d['id']),409,token=c)
        reply=dict(goal,id=token_hex(16),duel=d['id'],points=180000)
        call('arenaPost',reply,409,token=c)
        call('arenaPost',dict(reply,board='park'),422,token=b)
        call('arenaPost',dict(reply,rule='chrono'),422,token=b)
        call('arenaPost',reply,token=b)
        call('arenaPost',reply,token=b)
        call('arenaPost',dict(reply,id=token_hex(16)),409,token=b)
        assert call('arenaDuels',token=a)['items'][0]['reply']==180000
        call('arenaPost',dict(goal,id=token_hex(16),points=100),token=b)
        assert not call('arenaRank',token=c,scope='friends',**track)['items']
        for period in ['week','month','all']:
            rows=call('arenaRank',period=period,scope='friends',token=a,**track)['items']
            assert [r['handle'] for r in rows]==[nb,na]
        call('arenaRank',period='previous',**track)
        call('arenaMedals',token=b)
        alerts=call('arenaInbox',token=a)['items']
        assert {r['kind'] for r in alerts}=={'passed','reply','friend'}
        call('arenaRead',dict(through=alerts[0]['seq']),token=a)
        assert call('arenaCount',token=a)['count']==0 and call('arenaCount',token=b)['count']>0
        call('arenaReview',token=b,expected=403,**track)
        call('arenaVisibility',dict(id=goal['id'],hidden=True),403,token=a)
        link(b,na,'challenge',run=reply['id'])
        pending=next(x for x in call('arenaDuels',token=a)['items'] if x['state']=='open')
        call('arenaClose',dict(id=pending['id']),token=a)
        call('arenaPost',dict(reply,id=token_hex(16),duel=pending['id']),409,token=a)
        link(b,na,'challenge',run=reply['id'])
        link(b,na,'remove')
        assert sum(m['state']=='closed' for m in call('arenaDuels',token=a)['items'])==2
    finally:
        for token,password in users:
            call('deleteAccount',dict(password=password),token=token)
    assert all(r['id']!=goal['id'] for r in call('arenaRank',**track)['items'])
    print('OK · amis, duels privés, résultats, périodes, alertes, modération et suppression')
if __name__=='__main__':
    main()
