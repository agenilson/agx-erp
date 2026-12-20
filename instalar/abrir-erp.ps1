# ERP AGX - abre o ERP no computador (liga o servidor local se precisar)
$ErrorActionPreference='SilentlyContinue'
$Port=8723
$Root=Split-Path -Parent $PSScriptRoot
$Url="http://localhost:$Port/"
function Test-Up{try{$t=New-Object Net.Sockets.TcpClient;$t.Connect('127.0.0.1',$Port);$t.Close();return $true}catch{return $false}}
if(-not (Test-Up)){
  $ps="$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
  Start-Process -FilePath $ps -WindowStyle Hidden -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-File',"`"$PSScriptRoot\servidor.ps1`"",'-Port',"$Port",'-Root',"`"$Root`"")
  for($i=0;$i -lt 60 -and -not (Test-Up);$i++){Start-Sleep -Milliseconds 250}
}
$pf86=${env:ProgramFiles(x86)}
$br=@("$pf86\Microsoft\Edge\Application\msedge.exe","$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe","$env:ProgramFiles\Google\Chrome\Application\chrome.exe","$pf86\Google\Chrome\Application\chrome.exe","$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
if($br){Start-Process -FilePath $br -ArgumentList "--app=$Url"}else{Start-Process $Url}
