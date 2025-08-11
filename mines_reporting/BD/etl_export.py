import pandas as pd
from sqlalchemy import create_engine

# Connexion aux bases source et DWH
src_engine = create_engine('mysql+pymysql://root:@localhost/cdc_db')
dwh_engine = create_engine('mysql+pymysql://root:@localhost/mines_dwh')

# Extraction
df = pd.read_sql('SELECT * FROM ancien_lp', src_engine)

# Transformation de la date
df['date_key'] = pd.to_datetime(df['date_insertion'])
df['mois'] = df['date_key'].dt.month
df['annee'] = df['date_key'].dt.year
df['trimestre'] = df['date_key'].dt.quarter
df['jour'] = df['date_key'].dt.day

# Chargement dans dim_temps (évite les doublons)
df_temps = df[['date_key', 'jour', 'mois', 'trimestre', 'annee']].drop_duplicates()
df_temps.to_sql('dim_temps', dwh_engine, if_exists='append', index=False)
