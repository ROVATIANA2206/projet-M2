import os
from pathlib import Path
from decouple import config
from mongoengine import connect
from celery.schedules import crontab

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = config("SECRET_KEY", default="django-insecure-dev-key")
DEBUG = config("DEBUG", default=True, cast=bool)
ALLOWED_HOSTS = ["*"] if DEBUG else ["your-domain.com"]

INSTALLED_APPS = [
    # Django core
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',

    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',

    # Local apps
    'accounts',
    'exports',
    'ov_app',
    'ai_engine',
    'api',
    'warehouse_app',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',  # Must be high
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
]

ROOT_URLCONF = 'mines_reporting.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],  # add if you have templates outside apps
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'mines_reporting.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    },
    'cdc_db': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'cdc_db',
        'USER': 'root',
        'PASSWORD': '',
        'HOST': 'localhost',
        'PORT': '3306',
    },
    'cdc_ov': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'cdc_ov',
        'USER': 'root',
        'PASSWORD': '',
        'HOST': 'localhost',
        'PORT': '3306',
    },
    'ip1_db': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'ip1_db',
        'USER': 'root',
        'PASSWORD': '',
        'HOST': 'localhost',
        'PORT': '3306',
    },
    'warehouse': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'mines_dwh',
        'USER': 'root',
        'PASSWORD': '',
        'HOST': 'localhost',
        'PORT': '3306',
    },
}

DATABASE_ROUTERS = ['mines_reporting.dbrouters.dbrouters.MinesDBRouter']
AUTH_USER_MODEL = 'accounts.CustomUser'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 50,
}

# CORS
CORS_ALLOW_ALL_ORIGINS = True  # en prod restreindre
CORS_ALLOW_CREDENTIALS = True
# Optionnel en prod :
# CORS_ALLOWED_ORIGINS = [
#     "http://localhost:5173",
#     "https://ton-domaine.com",
# ]
# CORS_ALLOW_ALL_ORIGINS = False

STATIC_URL = '/static/'

LANGUAGE_CODE = 'fr-fr'
TIME_ZONE = 'Indian/Antananarivo'
USE_I18N = True
USE_TZ = True

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Mongo (si utilisé)
connect(
    db='mines_reporting',
    host='localhost',
    port=27017,
)

# Celery
from celery.schedules import crontab

CELERY_BROKER_URL = config("CELERY_BROKER_URL", default="redis://localhost:6379/0")
CELERY_RESULT_BACKEND = config("CELERY_RESULT_BACKEND", default="redis://localhost:6379/1")

# Optionnel : contrôle du fuseau horaire de Celery pour qu'il suive Django
CELERY_TIMEZONE = "Indian/Antananarivo"
CELERY_ENABLE_UTC = False  # cohérent avec USE_TZ et TIME_ZONE si tu veux travailler en local

CELERY_BEAT_SCHEDULE = {
    'check-and-run-etl-every-minute': {
        'task': 'warehouse_app.tasks.check_and_run_etl',
        'schedule': crontab(minute='*/1'),  # toutes les minutes
    },
}

