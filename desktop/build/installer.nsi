; Instalador do ERP AGX para Windows (por usuário, sem precisar de administrador)
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!define APP "ERP AGX"
!define EXE "ERP AGX.exe"
; nome do atalho na Área de Trabalho e no menu Iniciar
!define ATALHO "AGX-GESTÃO DE OBRAS"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\erp-agx"
Name "${APP} ${VERSION}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\ERP AGX"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "AGX Engenharia"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1046 "ProductName" "ERP AGX"
VIAddVersionKey /LANG=1046 "CompanyName" "AGX Engenharia"
VIAddVersionKey /LANG=1046 "FileDescription" "Instalador do ERP AGX"
VIAddVersionKey /LANG=1046 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1046 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1046 "LegalCopyright" "AGX Engenharia"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Instalar o ERP AGX ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "O ERP AGX será instalado neste computador.$\r$\n$\r$\nCada obra fica salva como arquivo .agx na pasta que você escolher na primeira vez que abrir o programa. Se já houver uma versão instalada, ela será atualizada e seus orçamentos continuam onde estão.$\r$\n$\r$\nClique em Avançar para continuar."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o ERP AGX agora"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

Section "ERP AGX"
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Sleep 1000
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar ERP AGX.exe"
  Delete "$DESKTOP\ERP AGX.lnk" ; nome antigo
  CreateShortCut "$DESKTOP\${ATALHO}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  Delete "$SMPROGRAMS\ERP AGX.lnk" ; nome antigo
  CreateShortCut "$SMPROGRAMS\${ATALHO}.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  ; arquivos .agx abrem no ERP AGX com dois cliques
  WriteRegStr HKCU "Software\Classes\.agx" "" "ERPAGX.Obra"
  WriteRegStr HKCU "Software\Classes\ERPAGX.Obra" "" "Obra do ERP AGX"
  WriteRegStr HKCU "Software\Classes\ERPAGX.Obra\DefaultIcon" "" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "Software\Classes\ERPAGX.Obra\shell\open\command" "" '"$INSTDIR\${EXE}" "%1"'
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  ; aparece em Configurações > Aplicativos
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "ERP AGX"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "AGX Engenharia"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Desinstalar ERP AGX.exe"'
  WriteRegStr HKCU "${UNKEY}" "QuietUninstallString" '"$INSTDIR\Desinstalar ERP AGX.exe" /S'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNKEY}" "EstimatedSize" "$0"
  ; atualização automática: reabre o programa depois de instalar
  ${GetParameters} $R0
  ClearErrors
  ${GetOptions} $R0 "--force-run" $R1
  IfErrors +2 0
  Exec '"$INSTDIR\${EXE}"'
SectionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Sleep 800
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\ERP AGX.lnk"
  Delete "$DESKTOP\${ATALHO}.lnk"
  Delete "$SMPROGRAMS\ERP AGX.lnk"
  Delete "$SMPROGRAMS\${ATALHO}.lnk"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\Classes\ERPAGX.Obra"
  DeleteRegKey HKCU "Software\Classes\.agx"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
