$ErrorActionPreference='Stop'
$PSNativeCommandUseErrorActionPreference=$true
if (!(Test-Path 'app/src/main/assets/catalog.db')) {
    Expand-Archive -LiteralPath catalog.zip -DestinationPath app/src/main/assets -Force
}
$expected=(Get-Content 'app/src/main/assets/catalog.json' -Raw | ConvertFrom-Json).version
if ((Get-FileHash 'app/src/main/assets/catalog.db').Hash -ne $expected) {
    throw 'Empreinte du catalogue incorrecte. Vérifiez catalog.zip et catalog.json.'
}
$sdk=if($env:ANDROID_HOME){$env:ANDROID_HOME}else{"$HOME/AppData/Local/Android/Sdk"}
$bt="$sdk/build-tools/35.0.0"
$jar="$sdk/platforms/android-35/android.jar"
$src='app/src/main'
New-Item -ItemType Directory -Force work/classes,work/dex | Out-Null
& "$bt/aapt2.exe" compile --dir "$src/res" -o work/res.zip
& "$bt/aapt2.exe" link -I $jar --manifest "$src/AndroidManifest.xml" -A "$src/assets" -o work/raw.apk work/res.zip
javac -encoding UTF-8 --release 11 -classpath "$jar;app/libs/core.jar" -d work/classes "$src/java/fr/miette/Main.java" "$src/java/fr/miette/Scan.java" "$src/java/fr/miette/Catalog.java" "$src/java/fr/miette/Decoder.java"
jar cf work/app.jar -C work/classes .
& "$bt/d8.bat" --min-api 26 --lib $jar --output work/dex work/app.jar app/libs/core.jar
jar uf work/raw.apk -C work/dex classes.dex
& "$bt/zipalign.exe" -f 4 work/raw.apk work/aligned.apk
if(!(Test-Path work/debug.jks)){keytool -genkeypair -keystore work/debug.jks -alias miette -storepass android -keypass android -dname "CN=Miette Debug" -keyalg RSA -validity 10000}
& "$bt/apksigner.bat" sign --ks work/debug.jks --ks-pass pass:android --out Miette-V2.apk work/aligned.apk
& "$bt/apksigner.bat" verify --verbose Miette-V2.apk



