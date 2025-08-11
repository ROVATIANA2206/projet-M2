import sqlite3
import json
import os
import re

def clean_sql(sql_text):
    lines = sql_text.splitlines()
    cleaned_lines = []
    for line in lines:
        line = line.strip()
        if not line or line.startswith('--') or line.startswith('/*') or line.startswith('#'):
            continue
        if any(keyword in line.upper() for keyword in [
            'ENGINE=', 'COLLATE', 'AUTO_INCREMENT', 'CHARACTER SET',
            'SET ', 'LOCK TABLES', 'UNLOCK TABLES', 'START TRANSACTION',
            'COMMIT', 'KEY', 'DEFAULT CHARSET'
        ]):
            continue
        line = re.sub(r'\bint\(\d+\)', 'INTEGER', line, flags=re.IGNORECASE)
        line = re.sub(r'\bvarchar\(\d+\)', 'TEXT', line, flags=re.IGNORECASE)
        line = re.sub(r'\bchar\(\d+\)', 'TEXT', line, flags=re.IGNORECASE)
        line = re.sub(r'COMMENT\s+\'[^\']*\'', '', line, flags=re.IGNORECASE)
        line = re.sub(r'\s+AUTO_INCREMENT', '', line, flags=re.IGNORECASE)
        line = line.replace('`', '"')
        cleaned_lines.append(line)
    return '\n'.join(cleaned_lines)


# Connexion SQLite temporaire
conn = sqlite3.connect("temp.db")
cursor = conn.cursor()

# Charger les fichiers SQL à traiter
sql_files = [
    "D:/boss IRD/M2/BOKY.Projet M2/mines_reporting/BD/cdc_db.sql",
    "D:/boss IRD/M2/BOKY.Projet M2/mines_reporting/BD/cdc_ov.sql"
]

for sql_file in sql_files:
    try:
        with open(sql_file, 'r', encoding='utf-8') as f:
            raw_sql = f.read()
            cleaned_sql = clean_sql(raw_sql)
            statements = cleaned_sql.split(';')

            for stmt in statements:
                stmt = stmt.strip()
                if not stmt:
                    continue
                try:
                    cursor.execute(stmt)
                except Exception as e:
                    print(f"⛔ Ignoré : {stmt[:80]}... → {e}")
        print(f"✅ Importation SQL terminée : {sql_file}")
    except Exception as e:
        print(f"❌ Erreur dans {sql_file} : {e}")

# Exporter en JSON
os.makedirs("json_exports", exist_ok=True)
tables = cursor.execute("SELECT name FROM sqlite_master WHERE type='table';").fetchall()

for table in tables:
    name = table[0]
    try:
        rows = cursor.execute(f"SELECT * FROM {name}").fetchall()
        cols = [desc[0] for desc in cursor.description]
        data = [dict(zip(cols, row)) for row in rows]
        with open(f"json_exports/{name}.json", 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"✅ Exporté : {name}.json")
    except Exception as e:
        print(f"❌ Erreur export {name} : {e}")

conn.close()
