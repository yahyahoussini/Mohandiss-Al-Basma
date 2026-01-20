$output = npx tsc --noEmit --project tsconfig.app.json 2>&1
$output | Out-File -FilePath "typescript-errors.txt" -Encoding UTF8
Get-Content "typescript-errors.txt"
