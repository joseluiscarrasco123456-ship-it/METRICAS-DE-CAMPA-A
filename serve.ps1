$port = 8080
$root = $PSScriptRoot

# Abre Chrome automáticamente (comentado para entornos headless)
# Start-Process "chrome.exe" "http://localhost:$port/"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Host "=== Innova Motor Server ===" -ForegroundColor Cyan
Write-Host "Server running at:" -ForegroundColor Yellow
Write-Host "  http://localhost:$port/" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop" -ForegroundColor Gray
Write-Host ""

$mime = @{
    ".html" = "text/html; charset=utf-8"
    ".js"   = "application/javascript; charset=utf-8"
    ".css"  = "text/css; charset=utf-8"
    ".png"  = "image/png"
    ".jpg"  = "image/jpeg"
    ".svg"  = "image/svg+xml"
    ".json" = "application/json"
}

while ($listener.IsListening) {
    try {
        $ctx = $listener.GetContext()
        $req = $ctx.Request
        $res = $ctx.Response

        $filePath = $req.Url.AbsolutePath.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)
        if ([string]::IsNullOrEmpty($filePath)) { $filePath = "index.html" }
        $fullPath = [IO.Path]::Combine($root, $filePath)

        if (!(Test-Path -LiteralPath $fullPath -PathType Leaf)) {
            $res.StatusCode = 404
            $buffer = [Text.Encoding]::UTF8.GetBytes("404 Not Found")
            $res.ContentLength64 = $buffer.Length
            $res.OutputStream.Write($buffer, 0, $buffer.Length)
        } else {
            $ext = [IO.Path]::GetExtension($fullPath).ToLower()
            $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
            $res.CacheControl = "no-cache, no-store, must-revalidate"
            $buffer = [IO.File]::ReadAllBytes($fullPath)
            $res.ContentLength64 = $buffer.Length
            $res.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        $res.Close()
    } catch {
        # client disconnect
    }
}
$listener.Stop()
