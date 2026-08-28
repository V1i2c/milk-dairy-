# Setup Instructions

Ye zip mein sab kuch pre-configured hai except Android platform folder — wo tumhe khud generate karni hai kyunki uske liye internet se Capacitor templates download hote hain.

## Termux mein karo (isi order mein)

```bash
cd ~
rm -rf milk-diary
unzip /sdcard/Download/milk-diary-fixed.zip -d milk-diary
cd milk-diary
pwd
```

`pwd` output `/data/data/com.termux/files/home/milk-diary` aana chahiye — confirm karo isi folder mein ho.

```bash
npm install
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npm run build
npx cap add android
```

Ye Android platform generate karega. Iske baad git set karo:

```bash
git init
git add .
git status
```

`git status` check karo — sirf project files (`src/`, `android/`, `package.json`, etc.) honi chahiye. `.gitignore` already `node_modules/`, `dist/`, aur build junk ko exclude kar deta hai.

```bash
git commit -m "initial commit with capacitor and android 16 workflow"
git branch -M main
```

## Purana GitHub repo clean karo

GitHub.com pe repo `milk-diary-app` khol ke **Settings → Danger Zone → Delete this repository** se delete karo (chahe to naya naam bhi de sakte ho, purana rakhne ki zaroorat nahi).

Fresh repo banao (`github.com/new`), same naam se, empty (koi README nahi).

```bash
git remote add origin https://github.com/V1i2c/milk-diary-app.git
git push -u origin main
```

Push hote hi GitHub Actions tab mein "Build APK" workflow auto-run hoga — Android 16 (API 36) SDK use karke build hoga. Green tick ke baad us run ke "Artifacts" section se `app-debug.apk` download karo.
