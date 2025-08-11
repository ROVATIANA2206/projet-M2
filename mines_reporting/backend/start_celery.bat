@echo off
REM Active le venv (à adapter si ton dossier s’appelle env ou venv)
call "%~dp0\..\env\Scripts\activate.bat"

REM Démarre le worker en solo
start "" cmd /k "python -m celery -A mines_reporting worker --loglevel=info --pool=solo --concurrency=1"

REM Démarre le beat
start "" cmd /k "python -m celery -A mines_reporting beat --loglevel=info"

REM Fin du script principal
