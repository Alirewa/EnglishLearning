; اسکریپت سفارشی NSIS برای EnglishHub
; افزودن گزینهٔ «اجرا هنگام روشن‌شدن ویندوز» و لینک گیت‌هاب نویسنده.

!include "nsDialogs.nsh"
!include "LogicLib.nsh"

; ---- فقط در نصب‌کننده (نه حذف‌کننده) ----
!ifndef BUILD_UNINSTALLER

  Var StartupCheckbox
  Var StartupState
  Var GithubLink

  ; صفحهٔ سفارشی پس از انتخاب مسیر نصب
  !macro customPageAfterChangeDir
    Page custom EnglishHubOptionsCreate EnglishHubOptionsLeave
  !macroend

  Function EnglishHubOptionsCreate
    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}

    ${NSD_CreateCheckbox} 0 10u 100% 12u "Run EnglishHub automatically when Windows starts"
    Pop $StartupCheckbox

    ${NSD_CreateLabel} 0 42u 100% 20u "This application was created by @Alirewa. Support the developer on GitHub:"
    Pop $0

    ${NSD_CreateLink} 0 64u 100% 12u "https://github.com/Alirewa/EnglishLearning"
    Pop $GithubLink
    ${NSD_OnClick} $GithubLink EnglishHubOpenGithub

    nsDialogs::Show
  FunctionEnd

  Function EnglishHubOpenGithub
    ExecShell "open" "https://github.com/Alirewa/EnglishLearning"
  FunctionEnd

  Function EnglishHubOptionsLeave
    ${NSD_GetState} $StartupCheckbox $StartupState
  FunctionEnd

  ; اعمال گزینهٔ استارتاپ هنگام نصب
  !macro customInstall
    ${If} $StartupState == ${BST_CHECKED}
      CreateShortcut "$SMSTARTUP\EnglishHub.lnk" "$INSTDIR\EnglishHub.exe"
    ${EndIf}
  !macroend

!endif

; پاک‌سازی میان‌بر استارتاپ هنگام حذف
!macro customUnInstall
  Delete "$SMSTARTUP\EnglishHub.lnk"
!macroend
