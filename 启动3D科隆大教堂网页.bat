@echo off
chcp 65001 >nul
title 德国科隆大教堂 Kölner Dom · 1:1 纯净教堂仿 UE5 实时 3D 网页
echo ============================================================
echo   德国科隆大教堂 (Kölner Dom) 1:1 纯净教堂仿 UE5 实时 3D 网页
echo   105 尊独立精雕 + 6 大真 3D 高浮雕 + 271 处实例化拱券/壁龛像
echo   室外 360° 黄金光影全景 + 第一视角推门入殿漫游与南塔 97m 登顶
echo ------------------------------------------------------------
echo   本机访问:   http://127.0.0.1:4173
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
  for /f "tokens=1" %%b in ("%%a") do echo   局域网访问: http://%%b:4173
)
echo   (保持此窗口开启，关闭窗口即可停止服务)
echo ============================================================
start "" "http://127.0.0.1:4173"
cd /d "%~dp0web\dist"
python -m http.server 4173 --bind 0.0.0.0
pause
