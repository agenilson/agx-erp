@echo off
chcp 65001 >nul
title Instalar ERP AGX
echo.
echo  ERP AGX - instalacao neste computador (sem precisar do GitHub)
echo.
if not exist "%~dp0instalar\instalar-windows.ps1" (
  echo  Descompacte o zip primeiro: botao direito no zip, Extrair tudo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar\instalar-windows.ps1"
echo.
pause
