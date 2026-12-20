# ERP AGX - instalador para Windows (nao precisa de internet nem do GitHub)
$ErrorActionPreference='Stop'
$Src=[IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$Dst=[IO.Path]::GetFullPath((Join-Path $env:LOCALAPPDATA 'AGX-ERP'))
Write-Host ''
Write-Host 'Instalando o ERP AGX em' $Dst
New-Item -ItemType Directory -Force -Path $Dst | Out-Null
if($Src -ne $Dst){& robocopy "$Src" "$Dst" /E /R:1 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null}
if(-not (Test-Path -LiteralPath (Join-Path $Dst 'index.html'))){Write-Host 'Nao foi possivel copiar os arquivos.';exit 1}
Get-ChildItem -LiteralPath $Dst -Recurse -File | Unblock-File -ErrorAction SilentlyContinue
$ps="$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$arg="-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$Dst\instalar\abrir-erp.ps1`""
$sh=New-Object -ComObject WScript.Shell
foreach($d in @([Environment]::GetFolderPath('Desktop'),[Environment]::GetFolderPath('Programs'))){
  if(-not $d){continue}
  $k=$sh.CreateShortcut((Join-Path $d 'ERP AGX.lnk'))
  $k.TargetPath=$ps;$k.Arguments=$arg;$k.WorkingDirectory=$Dst
  $k.IconLocation="$Dst\instalar\agx.ico,0";$k.WindowStyle=7;$k.Description='AGX Engenharia ERP'
  $k.Save()
}
Write-Host ''
Write-Host 'Pronto! O atalho "ERP AGX" foi criado na area de trabalho e no menu Iniciar.'
Write-Host 'Abrindo o ERP...'
Start-Process -FilePath $ps -WindowStyle Hidden -ArgumentList @('-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-File',"`"$Dst\instalar\abrir-erp.ps1`"")
