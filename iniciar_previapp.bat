@echo off
cd /d "%~dp0"
title PreviAPP - Servidor Local

:: Verificar si existe python
where python >nul 2>&1
if %errorlevel% equ 0 (
    echo Iniciando servidor en http://127.0.0.1:8123/index.html
    start "" "http://127.0.0.1:8123/index.html"
    python -m http.server 8123 --bind 127.0.0.1
    goto :fin
)

:: Si no hay python, abrir directamente el archivo local
echo No se encontro Python. Abriendo index.html directamente...
start "" "index.html"

:fin
pause