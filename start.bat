@echo off
title AI Engineering Lab — Local Server
echo Starting AI Engineering Lab on http://127.0.0.1:8080 ...
start "" http://127.0.0.1:8080
python server.py 8080 127.0.0.1
