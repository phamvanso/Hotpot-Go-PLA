@echo off
cd /d %~dp0
for %%a in ("%~dp0\.") do set "parent=%%~nxa"
set CocosProjectName=Cocos%parent%

title TheOneStudio Setup Script
echo Welcome to TheOneStudio setting up pipeline!!
echo This script will:
echo 1. Change cocos project name to %CocosProjectName%
echo 2. Update submodule
echo 3. Install npm dependencies
pause
setlocal

@REM Remove old submodule
git rm CocosPlayableAdsTemplate/assets/PLAGameFoundation
git rm CocosPlayableAdsTemplate/assets/PlayableParamterTool
git rm CocosPlayableAdsTemplate/tools/optimize-size
git rm CocosPlayableAdsTemplate/extensions/cocos-mcp-server

@REM Rename Cocos Project
ren CocosPlayableAdsTemplate %CocosProjectName%

@REM Run Node.js script with the new project name as a parameter
cmd /c "node setup.js %CocosProjectName%"

@REM Install npm dependencies
echo Installing npm dependencies...
cd %CocosProjectName%
cmd /c "npm install"
cd ..

@REM RE-Add submodule
git submodule add git@github.com:The1Studio/PLAGameFoundation.git %CocosProjectName%/assets/PLAGameFoundation

git submodule add git@github.com:The1Studio/PlayableParamterTool.git %CocosProjectName%/assets/PlayableParamterTool

git submodule add git@github.com:The1Studio/optimize-size.git %CocosProjectName%/tools/optimize-size

git submodule add git@github.com:The1Studio/cocos-mcp-server.git %CocosProjectName%/extensions/cocos-mcp-server

git submodule foreach git switch develop