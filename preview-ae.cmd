@echo off
setlocal
pushd "%~dp0"
set "AE_PREVIEW_NODE=node.exe"
where node.exe >nul 2>&1
if errorlevel 1 set "AE_PREVIEW_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "dist\index.html" (
  echo Preview build not found. Run pnpm build in this folder first.
  popd
  pause
  exit /b 1
)
echo Open http://127.0.0.1:5198/ in your browser. Keep this window open during preview.
"%AE_PREVIEW_NODE%" scripts\preview-pages.mjs --port=5198 --ae
set "AE_PREVIEW_EXIT=%errorlevel%"
popd
if not "%AE_PREVIEW_EXIT%"=="0" pause
exit /b %AE_PREVIEW_EXIT%
