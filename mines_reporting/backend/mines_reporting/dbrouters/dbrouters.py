class MinesDBRouter:
    def db_for_read(self, model, **hints):
        if model._meta.app_label == 'ov_app':
            return 'cdc_ov'
        elif model._meta.app_label == 'accounts':
            return 'cdc_db'
        elif model._meta.app_label == 'ip1_app':
            return 'ip1_db'  # corrigé ici
        elif model._meta.app_label == 'warehouse_app':
            return 'warehouse'
        elif model._meta.app_label in ['auth', 'contenttypes', 'sessions', 'admin']:
            return 'default'
        return 'default'

    def db_for_write(self, model, **hints):
        if model._meta.app_label == 'ov_app':
            return 'cdc_ov'
        elif model._meta.app_label == 'accounts':
            return 'cdc_db'
        elif model._meta.app_label == 'ip1_app':
            return 'ip1_db'  # corrigé ici aussi
        elif model._meta.app_label == 'warehouse_app':
            return 'warehouse'
        elif model._meta.app_label in ['auth', 'contenttypes', 'sessions', 'admin']:
            return 'default'
        return 'default'

    def allow_relation(self, obj1, obj2, **hints):
        db_list = ('default', 'cdc_db', 'cdc_ov', 'ip1_db', 'warehouse')
        if obj1._state.db in db_list and obj2._state.db in db_list:
            return True
        return None

    def allow_migrate(self, db, app_label, model_name=None, **hints):
        if app_label in ['auth', 'contenttypes', 'sessions', 'admin']:
            return db == 'default'
        elif app_label == 'accounts':
            return db == 'cdc_db'
        elif app_label == 'ov_app':
            return db == 'cdc_ov'
        elif app_label == 'ip1_app':
            return db == 'ip1_db'  # corrigé ici aussi
        elif app_label == 'warehouse_app':
            return db == 'warehouse'
        return False
