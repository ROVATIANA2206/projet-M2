# warehouse_app/db_config.py  (CORRIGÉ)
from django.conf import settings
from sqlalchemy import create_engine

def get_db_connection(alias):
    db_conf = settings.DATABASES.get(alias)
    if not db_conf:
        raise ValueError(f"La base '{alias}' n'existe pas dans settings.DATABASES")
    
    user     = db_conf['USER']
    password = db_conf.get('PASSWORD', '')
    host     = db_conf['HOST']
    port     = db_conf.get('PORT', '3306')
    name     = db_conf['NAME']

    conn_str = f"mysql+pymysql://{user}:{password}@{host}:{port}/{name}"
    return create_engine(conn_str, echo=False)
