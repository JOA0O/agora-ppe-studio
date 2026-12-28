@echo off
title Dialectic Atlas - PPE 思辨学习星图
set PYTHONIOENCODING=utf-8
cd /d "%~dp0app"
echo 正在启动 Dialectic Atlas 本地工作台 (http://127.0.0.1:8765) ...
echo 如后台已在运行，将直接打开浏览器页面。
echo 按 Ctrl+C 或关闭此窗口即可停止服务。
python server.py --port 8765 --open
pause
