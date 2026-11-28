import json, random
from pathlib import Path
from locust import HttpUser, task, between
from locust.exception import StopUser
TOKENS=json.loads(Path(__file__).with_name('demo_tokens.json').read_text(encoding='utf-8'))
class SystemUser(HttpUser):
    wait_time=between(1,3)
    def on_start(self):
        role=random.choices(['user','operator','admin'],[70,25,5])[0]
        token=random.choice([x['token'] for x in TOKENS if x['role']==role])
        self.client.headers.update({'Authorization':f'Bearer {token}'})
        self.ids=[]
        with self.client.get('/api/v1/auth/me',catch_response=True) as r:
            if r.status_code!=200:
                r.failure(f'Authentication: {r.status_code}'); raise StopUser()
    @task(5)
    def tickets(self):
        with self.client.get('/api/v1/tickets',params={'page_size':20},catch_response=True) as r:
            if r.status_code==200: self.ids=[x['id'] for x in r.json()['items']]
    @task(3)
    def statistics(self): self.client.get('/api/v1/statistics')
    @task(2)
    def search(self): self.client.get('/api/v1/tickets',params={'search':random.choice(['акаунт','оплата','помилка','підтримка'])},name='/api/v1/tickets [search]')
    @task(2)
    def detail(self):
        if self.ids: self.client.get(f'/api/v1/tickets/{random.choice(self.ids)}',name='/api/v1/tickets/:id')
    @task(1)
    def create(self):
        title,body=random.choice([('Оплата','Не можу здійснити оплату замовлення.'),('Злам','Хтось вкрав мій акаунт.'),('Пропозиція','Додайте темну тему.'),('Помилка','Сторінка не завантажується.')])
        self.client.post('/api/v1/tickets',json={'title':'[LOAD] '+title,'text':body})
    @task(1)
    def categories(self): self.client.get('/api/v1/categories')
