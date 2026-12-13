Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$ErrorActionPreference = 'Stop'
$rootDir = $PSScriptRoot
$distDir = Join-Path $rootDir 'dist'
$zipPath = Join-Path $rootDir 'hub-dist.zip'

if (-not (Test-Path $distDir)) {
    New-Item -ItemType Directory -Path $distDir -Force | Out-Null
}

Copy-Item -Path (Join-Path $rootDir 'index.html') -Destination (Join-Path $distDir 'index.html') -Force
if (Test-Path (Join-Path $rootDir 'portal.html')) {
    Copy-Item -Path (Join-Path $rootDir 'portal.html') -Destination (Join-Path $distDir 'portal.html') -Force
}
if (Test-Path (Join-Path $rootDir 'CNAME')) {
    Copy-Item -Path (Join-Path $rootDir 'CNAME') -Destination (Join-Path $distDir 'CNAME') -Force
}
if (Test-Path (Join-Path $rootDir 'a8f3b2c1d9e447a591e2b6c738e8cb99.txt')) {
    Copy-Item -Path (Join-Path $rootDir 'a8f3b2c1d9e447a591e2b6c738e8cb99.txt') -Destination (Join-Path $distDir 'a8f3b2c1d9e447a591e2b6c738e8cb99.txt') -Force
}
if (Test-Path (Join-Path $rootDir 'feed.xml')) {
    Copy-Item -Path (Join-Path $rootDir 'feed.xml') -Destination (Join-Path $distDir 'feed.xml') -Force
}
if (Test-Path (Join-Path $rootDir 'sitemap.xml')) {
    Copy-Item -Path (Join-Path $rootDir 'sitemap.xml') -Destination (Join-Path $distDir 'sitemap.xml') -Force
}
if (Test-Path (Join-Path $rootDir 'robots.txt')) {
    Copy-Item -Path (Join-Path $rootDir 'robots.txt') -Destination (Join-Path $distDir 'robots.txt') -Force
}
if (-not (Test-Path (Join-Path $distDir '.nojekyll'))) {
    New-Item -ItemType File -Path (Join-Path $distDir '.nojekyll') -Force | Out-Null
}
if (Test-Path (Join-Path $rootDir 'assets')) {
    Copy-Item -Path (Join-Path $rootDir 'assets') -Destination $distDir -Recurse -Force
}
if (Test-Path (Join-Path $rootDir 'admin')) {
    Copy-Item -Path (Join-Path $rootDir 'admin') -Destination $distDir -Recurse -Force
}
Copy-Item -Path (Join-Path $rootDir '_headers') -Destination (Join-Path $distDir '_headers') -Force
Copy-Item -Path (Join-Path $rootDir 'netlify.toml') -Destination (Join-Path $distDir 'netlify.toml') -Force
Copy-Item -Path (Join-Path $rootDir '_redirects') -Destination (Join-Path $distDir '_redirects') -Force

if (Test-Path $zipPath) {
    Remove-Item -Path $zipPath -Force
}

$zip = [System.IO.Compression.ZipFile]::Open($zipPath, [System.IO.Compression.ZipArchiveMode]::Create)

$files = Get-ChildItem -Path $distDir -Recurse -File
foreach ($file in $files) {
    $relative = $file.FullName.Substring($distDir.Length + 1).Replace('\', '/')
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $relative, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
    Write-Host "Added entry: $relative"
}

$zip.Dispose()
Write-Host "SUCCESS: hub-dist.zip created"
