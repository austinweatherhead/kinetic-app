# iOS App Launch SOP
## From Zero to App Store — Repeatable Playbook

> Built from the Kinetic launch (Apr 29, 2026). Every nuance, gotcha, and workaround documented.

---

## OVERVIEW

**Goal:** Take a Vite + React + Capacitor app from local dev to live on the App Store.
**Time estimate:** 2–4 hours first time, ~45 min once fluent.
**Stack assumed:** Vite, React, Capacitor iOS v6, Node via nvm or manual path.

---

## PREREQUISITES

### Accounts
- [ ] Apple Developer account ($99/yr) — must be fully verified (gov ID required, takes 2–5 days after signup)
- [ ] App Store Connect access (same Apple ID)
- [ ] GitHub account (for privacy policy hosting)
- [ ] Xcode installed (latest stable)

### Environment
- Node path: `/Users/austin/.gemini/antigravity/scratch/node-v20.18.0-darwin-arm64/bin/`
- Always prefix Node commands: `export PATH="/Users/austin/.gemini/antigravity/scratch/node-v20.18.0-darwin-arm64/bin:$PATH"`
- Always prefix CocoaPods/cap sync: `export LANG=en_US.UTF-8 && export LC_ALL=en_US.UTF-8`
- GitHub CLI (`gh`) installed via Homebrew: `brew install gh`

---

## PHASE 1: APP ASSETS

### 1.1 App Icon
- Size: **1024×1024 PNG**, no alpha channel, no rounded corners (Apple adds them)
- Location: `ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png`
- `Contents.json` must reference it as universal 1024×1024
- Generate with `@resvg/resvg-js` (Rust SVG renderer — reliable, no browser needed)
- Script location: `/tmp/icon-gen/generate.mjs`
- Run: `node generate.mjs`

### 1.2 Splash Screen
- Size: **1242×2688 PNG**
- Location: `ios/App/App/Assets.xcassets/Splash.imageset/splash.png`
- `Contents.json` must exist in that imageset folder pointing to `splash.png`
- Generate with `@resvg/resvg-js`
- Script: `/tmp/icon-gen/splash.mjs`

### 1.3 LaunchScreen.storyboard
- Location: `ios/App/App/Base.lproj/LaunchScreen.storyboard`
- Set `backgroundColor` to match app bg (e.g. `#050505` = `red="0.0196" green="0.0196" blue="0.0196"`)
- Add centered `imageView` referencing the `Splash` imageset
- Use auto-layout constraints: centerX, centerY, width=40% of screen, height=50% of width
- Set `appearance="dark"` on the device element

### 1.4 App Store Screenshots
- Required size for **iPhone 6.5" display**: **1242×2688px**
- Required size for **iPad 13-inch display**: **2048×2732px**
- Generate at 1290×2796 (430×932 @ 3x DPR via puppeteer), then resize:
  ```bash
  # iPhone resize
  sips -z 2688 1242 screenshot.png --out screenshot.png
  # iPad resize
  sips -z 2732 2048 screenshot.png --out ipad/screenshot.png
  ```
- Use puppeteer-core with system Chrome: `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`
- Script: `/tmp/icon-gen/screenshots.mjs`
- Need at least 1 iPhone + 1 iPad screenshot to submit
- BOTH sets required — Apple rejects without iPad 13" screenshots

### 1.5 Privacy Policy
- Host on GitHub Pages: `https://[username].github.io/[repo]/app-store/privacy-policy.html`
- Enable Pages: `gh api repos/[user]/[repo]/pages -X POST --field 'source[branch]=main' --field 'source[path]=/'`
- Use the same URL for both **Privacy Policy URL** and **Support URL** if needed
- Template at: `app-store/privacy-policy.html`

### 1.6 App Store Listing Copy
- File: `app-store/listing.md`
- Fields: Name, Subtitle (30 chars), Description (4000 chars), Keywords (100 chars), URLs
- Review notes MUST include: test PIN, how to bypass Face ID, any pre-configured data

---

## PHASE 2: BUILD PREP

### 2.1 Final Build
```bash
export PATH="/Users/austin/.gemini/antigravity/scratch/node-v20.18.0-darwin-arm64/bin:$PATH"
cd /path/to/app
npm run build
export LANG=en_US.UTF-8 && export LC_ALL=en_US.UTF-8
npx cap sync ios
```

### 2.2 Git Commit
```bash
git add -A
git commit -m "App Store release: v1.0"
git push
```

---

## PHASE 3: APPLE DEVELOPER PORTAL SETUP

Do this BEFORE opening Xcode.

### 3.1 Register App ID
1. Go to: https://developer.apple.com/account/resources/identifiers/list
2. Click **+** → App IDs → App
3. Description: [App Name]
4. Bundle ID: **Explicit** → `com.[yourname].[appname]`
5. Enable capabilities: **HealthKit** (if used), **Sign In with Apple** (if used)
6. Register

### 3.2 Register Test Device
1. Get UDID: `xcrun xctrace list devices 2>/dev/null | grep -v Simulator | grep iPhone`
   - UDID is the long hex string in parentheses e.g. `(00008110-001C3C1C3E85401E)`
2. Go to: https://developer.apple.com/account/resources/devices/add
3. Platform: iOS, paste UDID, give it a name
4. Register

---

## PHASE 4: XCODE SIGNING & ARCHIVE

### 4.1 Open Project
```bash
open /path/to/ios/App/App.xcworkspace
```
Always open the `.xcworkspace`, NOT `.xcodeproj`.

### 4.2 General Tab
- Uncheck **Landscape Left** and **Landscape Right** under iPhone Orientation (portrait-only apps)
- Version: `1.0`, Build: `1`
- Minimum Deployment: iOS 15.0

### 4.3 Signing & Capabilities Tab
- Check **Automatically manage signing** ✓
- Team: select your Apple Developer account
- Expected red errors: "Communication with Apple failed" + "No profiles found"
  - These are **development** profile errors — they do NOT block archiving
  - They only go away once a device is registered and connected

### 4.4 Create Distribution Certificate (first time only)
1. Xcode → Settings (⌘,) → Accounts
2. Select Apple ID → **Manage Certificates...**
3. Click **+** → **Apple Distribution**
4. Close

### 4.5 Connect iPhone & Trust
- Plug iPhone into Mac via USB
- On iPhone: tap **"Trust This Computer"** → enter passcode
- Wait for Xcode to detect it
- Hit **"Try Again"** in Signing & Capabilities

**If keychain password prompt appears during archive:**
- Enter your **Mac login password**
- If that fails, try clicking **"Always Allow"** with blank password
- The login keychain must be unlocked (check in Keychain Access app)

### 4.6 Archive
1. Top device selector → **"Any iOS Device (arm64)"** — REQUIRED, Archive is greyed out otherwise
2. Mac menu bar → **Product → Archive**
3. Wait 3–10 minutes for build
4. Organizer opens automatically

### 4.7 Distribute
1. Select the archive → **Distribute App**
2. **App Store Connect** → Next
3. **Upload** → Next
4. Leave all defaults → Next → **Upload**
5. If "register app" screen appears: change Name from "App" to your actual app name
6. Encryption: select **"None of the algorithms mentioned above"**

---

## PHASE 5: APP STORE CONNECT

URL: https://appstoreconnect.apple.com

### 5.1 Wait for Build Processing
- Build takes **5–15 minutes** to appear after upload
- Status shows "Missing Compliance" until you answer encryption question
- Don't try to submit until build is selectable

### 5.2 Required Fields Checklist
- [ ] **Previews and Screenshots** — iPhone 6.5" + iPad 13" (both required)
- [ ] **Promotional Text** (170 chars) — changeable without resubmitting
- [ ] **Description** (4000 chars)
- [ ] **Keywords** (100 chars, comma-separated)
- [ ] **Support URL**
- [ ] **Privacy Policy URL**
- [ ] **Primary Category**
- [ ] **Age Rating** — complete questionnaire (answer None/No to everything for clean apps)
- [ ] **Content Rights** — "Does not contain third-party content"
- [ ] **Build** — click + and select your uploaded build
- [ ] **App Privacy** — complete data collection questionnaire
- [ ] **App Review Information** — contact info + notes for reviewer

### 5.3 App Review Notes Template
```
To access the app: tap "Continue" on the phone number screen, enter any number, 
then use PIN: 1234. All features are available without a real account. 
[Any pre-loaded data notes here]
```

### 5.4 App Privacy (No Data Collected)
- Left sidebar → App Privacy → Get Started
- "Do you collect data?" → No
- Done — takes 2 minutes

### 5.5 Release Settings
- **"Automatically release this version"** — goes live immediately on approval

### 5.6 Submit
- Click **"Add for Review"** at top of page
- Fix any validation errors shown in the red box
- Common blockers: missing iPad screenshots, missing age rating, missing category

---

## PHASE 6: POST-SUBMISSION

- Apple review: **24–48 hours** typically
- Email notification sent to Apple ID email on approval/rejection
- If rejected: read the rejection reason carefully, fix, resubmit same day
- Most common rejections: broken demo account, missing privacy policy, crashes

---

## COMMON ERRORS & FIXES

| Error | Fix |
|-------|-----|
| `Product → Archive` greyed out | Device selector must be "Any iOS Device (arm64)", not a simulator |
| "Communication with Apple failed" | Register a device in Apple Developer portal, connect phone, hit Try Again |
| "No profiles found" | Same as above — dev profile error, doesn't block Archive |
| Screenshot dimensions wrong | `sips -z 2688 1242 file.png` for iPhone, `sips -z 2732 2048` for iPad |
| Build not appearing in App Store Connect | Wait 5–15 min after upload, refresh page |
| Keychain password rejected | Open Keychain Access, verify "login" keychain is unlocked |
| `cap sync` UTF-8 error | Prefix with `export LANG=en_US.UTF-8 && export LC_ALL=en_US.UTF-8` |
| npm/node not found | `export PATH="/Users/austin/.gemini/antigravity/scratch/node-v20.18.0-darwin-arm64/bin:$PATH"` |
| iPad screenshots required | Always generate iPad 13" screenshots (2048×2732), App Store requires them |

---

## BUNDLE ID CONVENTION
`com.austinweatherhead.[appname]`
- All lowercase, no spaces
- Examples: `com.austinweatherhead.kinetic`, `com.austinweatherhead.pulse`

---

## FILE STRUCTURE TEMPLATE
```
[app]/
├── app-store/
│   ├── listing.md              # All copy: name, description, keywords, URLs
│   ├── privacy-policy.html     # Dark-themed, hosted on GitHub Pages
│   └── screenshots/
│       ├── 01-login.png        # 1242×2688 (iPhone)
│       ├── 02-*.png
│       └── ipad/
│           ├── 01-login.png    # 2048×2732 (iPad)
│           └── ...
├── ios/
│   └── App/App/
│       ├── Assets.xcassets/
│       │   ├── AppIcon.appiconset/   # 1024×1024 PNG
│       │   └── Splash.imageset/      # 1242×2688 PNG
│       └── Base.lproj/
│           └── LaunchScreen.storyboard
```

---

## AUTOMATION ROADMAP (Future Claude Agent)

For a fully automated launch agent, the following steps require browser control:
1. Apple Developer portal — register App ID + device
2. App Store Connect — fill listing, upload screenshots, submit
3. GitHub — create repo, enable Pages

Steps that are fully automatable via CLI today:
- Build + cap sync
- Icon/splash/screenshot generation
- Git commit + push
- GitHub repo creation + Pages setup (`gh` CLI)
- Archive via `xcodebuild archive` (no Xcode GUI needed)
- Upload via `xcrun altool` or `xcrun notarytool`

**Target agent stack:**
- Claude Code with browser MCP (already available)
- `xcodebuild` CLI for archive/upload (no Xcode GUI)
- `gh` CLI for GitHub ops
- Templates in a `_templates/` repo for privacy policy, listing copy, icon generation

