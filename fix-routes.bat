@echo off
setlocal enabledelayedexpansion
for /r app\api %%f in (route.ts) do (
    echo Processing %%f
    echo export const dynamic = "force-dynamic"; > "%%f.tmp"
    type "%%f" >> "%%f.tmp"
    move /y "%%f.tmp" "%%f"
)
