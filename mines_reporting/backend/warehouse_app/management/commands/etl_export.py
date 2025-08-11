import pandas as pd
from sqlalchemy import create_engine
from django.core.management.base import BaseCommand

# Connexions aux bases
engines = {
    'cdc_db': create_engine('mysql+pymysql://root:@localhost/cdc_db'),
    'cdc_ov': create_engine('mysql+pymysql://root:@localhost/cdc_ov'),
    'ip1_db': create_engine('mysql+pymysql://root:@localhost/ip1_db'),
    'warehouse': create_engine('mysql+pymysql://root:@localhost/mines_dwh'),
}

class Command(BaseCommand):
    help = "ETL complet avec jointures sur les dimensions"

    def handle(self, *args, **kwargs):
        self.stdout.write(self.style.WARNING("🚀 Début du chargement ETL..."))

        try:
            # 1. Extraction
            df_lp = pd.read_sql("SELECT * FROM ancien_lp", engines['cdc_db'])
            df_substance = pd.read_sql("SELECT * FROM substance", engines['ip1_db'])

            df_lp['date_insertion'] = pd.to_datetime(df_lp['date_insertion'])

            # 2. dim_temps
            dim_temps = pd.DataFrame(df_lp['date_insertion'].dropna().unique(), columns=["date_key"])
            dim_temps["jour"] = dim_temps["date_key"].dt.day
            dim_temps["mois"] = dim_temps["date_key"].dt.month
            dim_temps["trimestre"] = dim_temps["date_key"].dt.quarter
            dim_temps["annee"] = dim_temps["date_key"].dt.year

            with engines['warehouse'].connect() as conn:
                existing_dates = pd.read_sql("SELECT date_key FROM dim_temps", conn)
                existing_dates["date_key"] = pd.to_datetime(existing_dates["date_key"])

            dim_temps = dim_temps[~dim_temps["date_key"].isin(existing_dates["date_key"])]
            dim_temps.to_sql("dim_temps", engines['warehouse'], if_exists='append', index=False)

            dim_temps_full = pd.read_sql("SELECT * FROM dim_temps", engines['warehouse'])
            dim_temps_full["date_key"] = pd.to_datetime(dim_temps_full["date_key"])

            # 3. dim_produit
            if 'nom_substance' in df_substance.columns:
                df_substance = df_substance.rename(columns={"nom_substance": "nom_produit"})
            if 'categorie' not in df_substance.columns:
                df_substance["categorie"] = "Non catégorisé"

            dim_produit = df_substance[["nom_produit", "categorie"]].drop_duplicates()

            with engines['warehouse'].connect() as conn:
                existing_produits = pd.read_sql("SELECT nom_produit FROM dim_produit", conn)

            dim_produit = dim_produit[~dim_produit["nom_produit"].isin(existing_produits["nom_produit"])]
            dim_produit.to_sql("dim_produit", engines['warehouse'], if_exists='append', index=False)

            dim_produit_full = pd.read_sql("SELECT * FROM dim_produit", engines['warehouse'])

            # 4. dim_societe
            dim_societe = df_lp[["nom_exportateur"]].dropna().drop_duplicates().rename(columns={"nom_exportateur": "nom_societe"})
            dim_societe["nif"] = "N/A"
            dim_societe["localisation"] = "Inconnue"

            with engines['warehouse'].connect() as conn:
                existing_societes = pd.read_sql("SELECT nom_societe FROM dim_societe", conn)

            dim_societe = dim_societe[~dim_societe["nom_societe"].isin(existing_societes["nom_societe"])]
            dim_societe.to_sql("dim_societe", engines['warehouse'], if_exists='append', index=False)

            dim_societe_full = pd.read_sql("SELECT * FROM dim_societe", engines['warehouse'])

            # 5. dim_direction (avec clé primaire id_direction)
            dim_direction = df_lp[["id_direction"]].dropna().drop_duplicates()
            dim_direction["nom_direction"] = "Direction_" + dim_direction["id_direction"].astype(str)
            dim_direction["region"] = "ND"

            with engines['warehouse'].connect() as conn:
                existing_directions = pd.read_sql("SELECT id_direction FROM dim_direction", conn)

            dim_direction = dim_direction[~dim_direction["id_direction"].isin(existing_directions["id_direction"])]
            dim_direction.to_sql("dim_direction", engines['warehouse'], if_exists='append', index=False)

            dim_direction_full = pd.read_sql("SELECT * FROM dim_direction", engines['warehouse'])

            # 6. dim_agent (statique, 1 seul agent)
            dim_agent = pd.DataFrame([{"nom_agent": "Inconnu", "role": "agent"}])

            with engines['warehouse'].connect() as conn:
                existing_agents = pd.read_sql("SELECT nom_agent FROM dim_agent", conn)

            if "Inconnu" not in existing_agents["nom_agent"].values:
                dim_agent.to_sql("dim_agent", engines['warehouse'], if_exists='append', index=False)

            dim_agent_full = pd.read_sql("SELECT * FROM dim_agent", engines['warehouse'])

            # 7. Table de faits : jointures avec dimensions
            df_fact = df_lp[["date_insertion", "nom_substance", "quantite", "nom_exportateur", "id_direction"]].copy()
            df_fact["date_insertion"] = pd.to_datetime(df_fact["date_insertion"])

            df_fact = df_fact.merge(dim_temps_full, how="left", left_on="date_insertion", right_on="date_key")
            df_fact = df_fact.merge(dim_produit_full, how="left", left_on="nom_substance", right_on="nom_produit")
            df_fact = df_fact.merge(dim_societe_full, how="left", left_on="nom_exportateur", right_on="nom_societe")
            df_fact = df_fact.merge(dim_direction_full, how="left", on="id_direction")

            df_fact["id_agent"] = dim_agent_full.iloc[0]["id_agent"]
            df_fact["valeur"] = df_fact["quantite"].fillna(0) * 1000
            df_fact["devise"] = "MGA"

            df_fact_export = df_fact[[
                "id_temps", "id_produit", "id_societe", "id_direction", "id_agent",
                "quantite", "valeur", "devise"
            ]].dropna()

            df_fact_export.to_sql("fact_exportations", engines['warehouse'], if_exists='append', index=False)

            self.stdout.write(self.style.SUCCESS("🎉 ETL exécuté avec succès."))

        except Exception as e:
            self.stderr.write(self.style.ERROR(f"❌ Échec ETL : {e}"))
