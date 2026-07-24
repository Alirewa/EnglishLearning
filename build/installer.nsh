; اسکریپت سفارشی NSIS برای EnglishHub
;  - صفحهٔ خوش‌آمد: اگر برنامه از قبل نصب باشد، انتخاب «نصب مجدد/تعمیر» یا «حذف کامل»
;  - صفحهٔ گزینه‌ها: اجرا هنگام روشن‌شدن ویندوز + لینک گیت‌هاب نویسنده

!include "nsDialogs.nsh"
!include "LogicLib.nsh"

; ---- فقط در نصب‌کننده (نه حذف‌کننده) ----
!ifndef BUILD_UNINSTALLER

  Var StartupCheckbox
  Var StartupState
  Var GithubLink

  Var ExistingUninstaller
  Var ReinstallRadio
  Var UninstallRadio
  Var WelcomeInfoLabel

  ; ---------------- صفحهٔ خوش‌آمد / تشخیص نصب قبلی ----------------
  !macro customWelcomePage
    Page custom EnglishHubWelcomeCreate EnglishHubWelcomeLeave
  !macroend

  Function EnglishHubDetectExisting
    ; تشخیص نصب قبلی از روی حذف‌کنندهٔ موجود در مسیر نصب پیش‌فرض
    StrCpy $ExistingUninstaller ""
    ${If} ${FileExists} "$INSTDIR\Uninstall EnglishHub.exe"
      StrCpy $ExistingUninstaller "$INSTDIR\Uninstall EnglishHub.exe"
    ${EndIf}
  FunctionEnd

  Function EnglishHubWelcomeCreate
    Call EnglishHubDetectExisting

    nsDialogs::Create 1018
    Pop $0
    ${If} $0 == error
      Abort
    ${EndIf}

    ${If} $ExistingUninstaller == ""
      ; نصب تازه
      ${NSD_CreateLabel} 0 10u 100% 60u "Welcome to the EnglishHub setup wizard.$\r$\n$\r$\nThis will install EnglishHub on your computer.$\r$\n$\r$\nClick Next to continue."
      Pop $WelcomeInfoLabel
    ${Else}
      ; از قبل نصب است
      ${NSD_CreateLabel} 0 6u 100% 30u "EnglishHub is already installed on this computer.$\r$\n$\r$\nWhat would you like to do?"
      Pop $WelcomeInfoLabel

      ${NSD_CreateRadioButton} 12u 44u 92% 12u "Reinstall / Repair EnglishHub"
      Pop $ReinstallRadio
      ${NSD_CreateRadioButton} 12u 62u 92% 12u "Uninstall — remove EnglishHub completely from this PC"
      Pop $UninstallRadio
      ${NSD_SetState} $ReinstallRadio ${BST_CHECKED}
    ${EndIf}

    nsDialogs::Show
  FunctionEnd

  Function EnglishHubWelcomeLeave
    ${If} $ExistingUninstaller != ""
      ${NSD_GetState} $UninstallRadio $0
      ${If} $0 == ${BST_CHECKED}
        ; اجرای حذف‌کنندهٔ موجود و بستن نصب‌کننده
        ExecWait '"$ExistingUninstaller"'
        Quit
      ${EndIf}
    ${EndIf}
  FunctionEnd

  ; ---------------- صفحهٔ گزینه‌ها (بعد از انتخاب مسیر) ----------------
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
    ${Else}
      Delete "$SMSTARTUP\EnglishHub.lnk"
    ${EndIf}
  !macroend

!endif

; پاک‌سازی میان‌بر استارتاپ هنگام حذف
!macro customUnInstall
  Delete "$SMSTARTUP\EnglishHub.lnk"
!macroend
