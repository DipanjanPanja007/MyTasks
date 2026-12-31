# My Tasks

## Build a release APK (free, on your computer)

Needs Node 22.13+, JDK 17 and Android Studio (Android SDK, `ANDROID_HOME` set).

    npm install
    npx expo install --check
    npx expo prebuild -p android --clean
    cd android
    ./gradlew assembleRelease        # Windows: gradlew.bat assembleRelease

APK: `android/app/build/outputs/apk/release/app-release.apk`. It is signed with the
debug key, which is fine for your own phone. Keep building on the same computer so
updates install over the old app without losing data.

## Install

Copy the APK to the phone, open it and allow "Install unknown apps".
Or enable USB debugging and run `adb install -r <path to apk>`.

## Stop reminders being delayed

- Settings > Apps > My Tasks > Battery: Unrestricted.
- Xiaomi, Oppo, Vivo, Realme: also allow Autostart. Samsung: keep it out of "Sleeping apps".
- Allow notifications, and "Alarms & reminders" if it is listed.
- "Force stop" cancels reminders until you open the app again.

Open the app at least once every 14 days so daily reminders keep being scheduled.
