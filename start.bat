@echo off
echo Starting local web server for EngVocabs...
echo Open your browser and go to http://localhost:8765
echo Press Ctrl+C to stop the server.
python -m http.server 8765
pause
