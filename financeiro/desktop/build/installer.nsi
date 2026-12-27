; Instalador do AGX Financeiro para Windows (por usuário, sem precisar de administrador)
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"
!define APP "AGX Financeiro"
!define EXE "AGX Financeiro.exe"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\agx-financeiro"
Name "${APP} ${VERSION}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\AGX Financeiro"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "AGX Engenharia"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1046 "ProductName" "AGX Financeiro"
VIAddVersionKey /LANG=1046 "CompanyName" "AGX Engenharia"
VIAddVersionKey /LANG=1046 "FileDescription" "Instalador do AGX Financeiro"
VIAddVersionKey /LANG=1046 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1046 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1046 "LegalCopyright" "AGX Engenharia"
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Instalar o AGX Financeiro ${VERSION}"
!define MUI_WELCOMEPAGE_TEXT "O AGX Financeiro será instalado neste computador.$\r$\n$\r$\nSe já houver uma versão instalada, ela será atualizada e seus dados continuam guardados.$\r$\n$\r$\nClique em Avançar para continuar."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o AGX Financeiro agora"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"

Section "AGX Financeiro"
  nsExec::Exec 'taskkill /F /IM "${EXE}"'
  Sleep 1000
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  SetOutPath "$INSTDIR"
  File /r "${SRC}\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar AGX Financeiro.exe"
  CreateShortCut "$DESKTOP\AGX Financeiro.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  CreateShortCut "$SMPROGRAMS\AGX Financeiro.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\${EXE}" 0
  ; aparece em Configurações > Aplicativos
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "AGX Financeiro"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "AGX Engenharia"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\${EXE},0"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Desinstalar AGX Financeiro.exe"'
  WriteRegStr HKCU "${UNKEY}" "QuietUninstallString" '"$INSTDIR\Desinstalar AGX Financeiro.exe" /S'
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
  Delete "$DESKTOP\AGX Financeiro.lnk"
  Delete "$SMPROGRAMS\AGX Financeiro.lnk"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
