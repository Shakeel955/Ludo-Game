param([Parameter(ValueFromRemainingArguments=$true)][string[]]$FlutterArgs)
$ErrorActionPreference = 'Stop'
$workspaceRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$cacheRoot = Join-Path $workspaceRoot 'build\dev-cache'
foreach ($folder in @('temp','pub','gradle','flutter-config')) {
    New-Item -ItemType Directory -Path (Join-Path $cacheRoot $folder) -Force | Out-Null
}
$env:TEMP = Join-Path $cacheRoot 'temp'
$env:TMP = $env:TEMP
$env:PUB_CACHE = Join-Path $cacheRoot 'pub'
$env:GRADLE_USER_HOME = Join-Path $cacheRoot 'gradle'
$env:ANDROID_HOME = 'D:\LudoProject\android-sdk-local'
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:ANDROID_USER_HOME = Join-Path $cacheRoot 'android-user'
$env:ANDROID_AVD_HOME = Join-Path $cacheRoot 'avd'
New-Item -ItemType Directory -Path $env:ANDROID_USER_HOME,$env:ANDROID_AVD_HOME -Force | Out-Null
# Flutter on Windows stores settings under APPDATA and gives them precedence
# over ANDROID_HOME. Isolate only this child process's Flutter configuration.
$env:APPDATA = Join-Path $cacheRoot 'flutter-config'
[System.IO.File]::WriteAllText((Join-Path $env:APPDATA '.flutter_settings'),
    (@{'android-sdk'=$env:ANDROID_HOME} | ConvertTo-Json), [System.Text.UTF8Encoding]::new($false))
$sdkRoot = $env:LUDO_FLUTTER_SDK_ROOT
if ([string]::IsNullOrWhiteSpace($sdkRoot)) {
    $sdkRoot = 'C:\src\flutter'
}
$sdkRoot = [System.IO.Path]::GetFullPath($sdkRoot)
$versionFile = Join-Path $sdkRoot 'bin\cache\flutter.version.json'
if (-not (Test-Path -LiteralPath $versionFile)) {
    throw "Flutter SDK metadata was not found at $sdkRoot. Set LUDO_FLUTTER_SDK_ROOT to Flutter 3.50.0."
}
$sdkVersion = Get-Content -LiteralPath $versionFile -Raw | ConvertFrom-Json
if ($sdkVersion.frameworkVersion -ne '3.50.0' -or $sdkVersion.dartSdkVersion -ne '3.14.0') {
    throw "Approved OD-01 requires Flutter 3.50.0 / Dart 3.14.0; found Flutter $($sdkVersion.frameworkVersion) / Dart $($sdkVersion.dartSdkVersion)."
}
$flutterRoot = Join-Path $cacheRoot 'flutter-3.50.0'
$flutterSnapshot = Join-Path $flutterRoot 'bin\cache\flutter_tools.snapshot'
$dartExecutable = Join-Path $sdkRoot 'bin\cache\dart-sdk\bin\dart.exe'
if (-not (Test-Path -LiteralPath $flutterSnapshot)) {
    # Keep Flutter's writable cache and tool snapshot on D:, while linking SDK
    # source and the large preinstalled artifacts to the approved C:\src SDK.
    New-Item -ItemType Directory -Path $flutterRoot -Force | Out-Null
    foreach ($item in Get-ChildItem -LiteralPath $sdkRoot -Force) {
        $targetPath = Join-Path $flutterRoot $item.Name
        if ($item.Name -ne 'bin') {
            if ($item.PSIsContainer) {
                New-Item -ItemType Junction -Path $targetPath -Target $item.FullName | Out-Null
            } else {
                Copy-Item -LiteralPath $item.FullName -Destination $targetPath
            }
            continue
        }
        New-Item -ItemType Directory -Path $targetPath -Force | Out-Null
        foreach ($binItem in Get-ChildItem -LiteralPath $item.FullName -Force) {
            $binTarget = Join-Path $targetPath $binItem.Name
            if ($binItem.Name -eq 'cache') {
                New-Item -ItemType Directory -Path $binTarget -Force | Out-Null
                foreach ($cacheItem in Get-ChildItem -LiteralPath $binItem.FullName -Force) {
                    $cacheTarget = Join-Path $binTarget $cacheItem.Name
                    if ($cacheItem.PSIsContainer) {
                        New-Item -ItemType Junction -Path $cacheTarget -Target $cacheItem.FullName | Out-Null
                    } else {
                        Copy-Item -LiteralPath $cacheItem.FullName -Destination $cacheTarget
                    }
                }
            } elseif ($binItem.PSIsContainer) {
                New-Item -ItemType Junction -Path $binTarget -Target $binItem.FullName | Out-Null
            } else {
                Copy-Item -LiteralPath $binItem.FullName -Destination $binTarget
            }
        }
    }
}
if (-not (Test-Path -LiteralPath $flutterSnapshot) -or -not (Test-Path -LiteralPath $dartExecutable)) {
    throw "The Flutter 3.50.0 project-local SDK overlay is incomplete at $flutterRoot."
}
# Flutter invokes Git to read its SDK revision. The installed SDK is owned by
# Administrators, so scope Git's ownership exception to this project process.
$env:GIT_CONFIG_COUNT = '2'
$env:GIT_CONFIG_KEY_0 = 'safe.directory'
$env:GIT_CONFIG_VALUE_0 = $sdkRoot
$env:GIT_CONFIG_KEY_1 = 'safe.directory'
$env:GIT_CONFIG_VALUE_1 = [System.IO.Path]::GetFullPath($flutterRoot)
$env:FLUTTER_ROOT = $flutterRoot
$env:FLUTTER_SUPPRESS_ANALYTICS = 'true'
Set-Location -LiteralPath $workspaceRoot
# Windows PowerShell wraps native stderr as errors when redirected. Flutter/Gradle
# warnings must not terminate a healthy build before its actual exit code arrives.
$ErrorActionPreference = 'Continue'
& $dartExecutable $flutterSnapshot --no-version-check @FlutterArgs
exit $LASTEXITCODE
