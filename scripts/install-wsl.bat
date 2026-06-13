@echo off
chcp 65001 >nul
echo 正在安装/更新 WSL（需管理员权限时请在 UAC 弹窗中点「是」）...
winget install Microsoft.WSL --accept-package-agreements --accept-source-agreements
echo.
echo 将 WSL 2 设为默认版本...
wsl --set-default-version 2
echo.
echo 可选：安装 Ubuntu 发行版
echo   wsl --install -d Ubuntu
echo.
echo 若提示需要重启，请重启电脑后再打开 Docker Desktop。
pause
