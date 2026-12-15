@echo off
title LO Connect - Tally
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Install it from nodejs.org ^(LTS^), then open this again. & pause & exit /b)
node lo-tally-agent.js
pause
