@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 (
 echo Instala Node.js 24 o superior desde https://nodejs.org/ y vuelve a abrir este archivo.
 pause
 exit /b 1
)
if not exist "node_modules\.bin\next.cmd" (
 echo Instalando dependencias en esta carpeta...
 call npm.cmd ci --no-audit --no-fund
 if errorlevel 1 (
  echo No se pudo completar la instalacion. Revisa la conexion y el mensaje de npm.
  pause
  exit /b 1
 )
)
echo Cuando aparezca Ready, abre la URL Local indicada por Next.js en tu navegador.
echo Para detener el juego presiona Ctrl+C.
call npm.cmd run dev
if errorlevel 1 pause
