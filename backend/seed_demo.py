import random, json, secrets
from datetime import datetime, timedelta, timezone
from pathlib import Path
from sqlalchemy import select, func
from app.db.session import SessionLocal
from app.models import User, Role, Request, Status, Category, Priority, RequestHistory
from app.core.security import hash_password, create_token
from app.api.tickets import analyze
from app.ml.classifier import load_model

SAMPLES = [
('Помилка сайту','Сторінка не завантажується після оновлення.'),('Збій сервера','Сервер не працює, система повністю недоступна.'),('Завантаження файлів','Не вдається прикріпити документ до форми.'),('Помилка пошуку','Пошук показує порожній екран.'),('Зависання','Застосунок зависає при відкритті налаштувань.'),
('Вхід','Не можу увійти в обліковий запис.'),('Пароль','Не надходить лист для відновлення пароля.'),('Злам акаунта','Хтось вкрав мій акаунт та змінив пароль.'),('Профіль','Не можу змінити електронну пошту в профілі.'),('Підтвердження','Код підтвердження облікового запису не приходить.'),
('Оплата','Не можу здійснити оплату замовлення.'),('Подвійне списання','З картки списали кошти двічі.'),('Повернення','Коли повернуть гроші за скасоване замовлення?'),('Рахунок','У рахунку зазначена неправильна сума.'),('Підписка','Після скасування підписки знову списали гроші.'),
('Графік роботи','Підкажіть години роботи служби підтримки.'),('Тарифи','Де переглянути актуальні тарифи?'),('Документи','Які документи потрібні для реєстрації?'),('Інструкція','Як завантажити звіт у форматі PDF?'),('Послуги','Які послуги доступні новим користувачам?'),
('Скарга','Працівник підтримки поводився неввічливо.'),('Обслуговування','Незадоволений якістю обслуговування.'),('Очікування','Моє звернення ігнорують вже тиждень.'),('Якість','Отримана послуга не відповідає опису.'),('Відповідь','Підтримка надіслала шаблонну відповідь без вирішення проблеми.'),
('Темна тема','Пропоную додати темну тему оформлення.'),('Сповіщення','Було б зручно налаштовувати сповіщення.'),('Експорт','Додайте можливість експортувати список у CSV.'),('Інтерфейс','Хотілося б збільшити розмір кнопок.'),('Фільтри','Пропоную зберігати обрані фільтри.'),
('Подяка','Дякую за допомогу та швидку відповідь.'),('Уточнення','Надсилаю додатковий коментар до попереднього повідомлення.'),('Помилився','Випадково надіслав повідомлення не за адресою.'),('Невідомо','Шось не так, не розумію що трапилось.'),('Повідомлення','Передаю вітання вашій команді.')]
PREFIX=['','Добрий день! ','Вітаю. ','Потрібна допомога. ','Терміново! ']
SUFFIX=['',' Будь ласка, перевірте.',' Це триває декілька днів.',' Дякую за відповідь.',' Пишу з телефону.',' Спробував ще раз, ситуація не змінилася.']
FIRST=['Олена','Андрій','Ірина','Максим','Софія','Олександр','Марія','Дмитро','Наталія','Іван']
LAST=['Коваленко','Шевченко','Бондаренко','Мельник','Ткаченко','Кравченко','Олійник','Бойко','Мороз','Лисенко']

def main():
    rng=random.Random(42)
    load_model()
    now=datetime.now(timezone.utc)
    with SessionLocal() as db:
        if db.scalar(select(func.current_database())) != 'text_classification':
            raise RuntimeError('Unexpected database')
        roles={r.code:r.id for r in db.scalars(select(Role))}
        statuses={r.code:r.id for r in db.scalars(select(Status))}
        users=[]; operators=[]; admins=[]; credentials=[]
        for role,n,group in [('user',100,users),('operator',5,operators),('admin',2,admins)]:
            for i in range(1,n+1):
                email=f'demo.{role}.{i:03d}@example.com'
                u=db.scalar(select(User).where(User.email==email))
                if u is None:
                    password=secrets.token_urlsafe(18)
                    u=User(email=email,full_name=f'{FIRST[(i-1)%10]} {LAST[((i-1)//10)%10]} ({role} {i})',role_id=roles[role],password_hash=hash_password(password),is_active=True)
                    db.add(u); db.flush()
                    credentials.append({'email':email,'password':password})
                if u.role_id!=roles[role] or not u.is_active: raise RuntimeError(f'Unexpected existing account: {email}')
                group.append(u.id)
        existing=set(db.scalars(select(Request.title).where(Request.user_id.in_(users),Request.title.startswith('[DEMO-'))))
        for i in range(1,1001):
            title,body=rng.choice(SAMPLES)
            title=f'[DEMO-{i:04d}] {title}'
            text=rng.choice(PREFIX)+body+rng.choice(SUFFIX)
            owner=rng.choice(users); status=rng.choices(['new','in_progress','resolved','closed'],[45,25,20,10])[0]
            date=now-timedelta(days=rng.randrange(30),minutes=rng.randrange(1440))
            if any(t.startswith(f'[DEMO-{i:04d}]') for t in existing): continue
            ticket=Request(user_id=owner,title=title,text=text,status_id=statuses[status],requires_review=True,created_at=date,updated_at=date)
            db.add(ticket); db.flush()
            result=analyze(db,ticket)
            if result.model_version=='unavailable': raise RuntimeError('ML unavailable; rolling back')
            result.created_at=date
            ticket.category_id=result.predicted_category_id; ticket.priority_id=result.predicted_priority_id; ticket.requires_review=result.requires_review
            if status!='new': db.add(RequestHistory(request_id=ticket.id,user_id=rng.choice(operators),field_name='status',old_value='new',new_value=status,created_at=date))
            if i%100==0: print(f'{i}/1000',flush=True)
        db.commit()
        p=Path('demo_tokens.json'); p.write_text(json.dumps([{'role':role,'token':create_token(uid)} for role,ids in [('user',users),('operator',operators),('admin',admins)] for uid in ids]),encoding='utf-8')
        if credentials:
            with open('demo_credentials.jsonl','a',encoding='utf-8') as f:
                for c in credentials: f.write(json.dumps(c)+'\n')
        print('Demo seed complete; tokens saved locally.')
if __name__=='__main__': main()
