from sqlalchemy.dialects.postgresql import insert
from app.db.session import SessionLocal
from app.models import Role, Category, Priority, Status

DATA = {
    Role: [('user','Користувач'),('operator','Оператор'),('admin','Адміністратор')],
    Category: [('technical_issue','Технічні проблеми'),('account_issue','Проблеми з обліковим записом'),('billing','Фінансові питання та оплата'),('information_request','Інформаційні запити'),('complaint','Скарги'),('suggestion','Пропозиції та побажання'),('other','Інші звернення')],
    Priority: [('low','Низький'),('medium','Середній'),('high','Високий'),('critical','Критичний')],
    Status: [('new','Нове'),('in_progress','В опрацюванні'),('resolved','Вирішено'),('closed','Закрито')]
}

def main():
    with SessionLocal.begin() as session:
        for model, rows in DATA.items():
            for i, (code, name) in enumerate(rows, 1):
                values = dict(code=code, name=name)
                if model is Priority:
                    values['level'] = i
                session.execute(insert(model).values(**values).on_conflict_do_nothing(index_elements=['code']))
    print('Lookup data seeded successfully')

if __name__ == '__main__':
    main()
