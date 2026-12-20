# ERP AGX - servidor local (so neste computador, endereco http://localhost:8723)
param([int]$Port=8723,[string]$Root='')
if(-not $Root){$Root=Split-Path -Parent $PSScriptRoot}
$Root=[IO.Path]::GetFullPath($Root)
$mime=@{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.json'='application/json; charset=utf-8';'.png'='image/png';'.ico'='image/x-icon';'.svg'='image/svg+xml';'.css'='text/css; charset=utf-8';'.webmanifest'='application/manifest+json';'.txt'='text/plain; charset=utf-8'}
$l=New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
try{$l.Start()}catch{exit 1}
while($l.IsListening){
  try{
    $c=$l.GetContext();$r=$c.Response
    $p=[Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if($p -eq '' -or $p.EndsWith('/')){$p=$p+'index.html'}
    $f=[IO.Path]::GetFullPath((Join-Path $Root ($p -replace '/','\')))
    if($f.StartsWith($Root,[StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $f -PathType Leaf)){
      $b=[IO.File]::ReadAllBytes($f);$e=[IO.Path]::GetExtension($f).ToLower()
      if($mime.ContainsKey($e)){$r.ContentType=$mime[$e]}else{$r.ContentType='application/octet-stream'}
      $r.AddHeader('Cache-Control','no-cache')
      $r.ContentLength64=$b.Length
      if($c.Request.HttpMethod -ne 'HEAD'){$r.OutputStream.Write($b,0,$b.Length)}
    }else{$r.StatusCode=404}
    $r.Close()
  }catch{}
}
