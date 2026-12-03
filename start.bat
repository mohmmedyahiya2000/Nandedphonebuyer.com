@echo off
set PATH=C:\Program Files\nodejs;%PATH%
echo Starting Nanded Phone Buyer...
npm.cmd run build
node server/index.js
pause
