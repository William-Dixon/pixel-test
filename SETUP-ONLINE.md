# Putting Sagen online (GitHub only)

Her site: `https://<you>.github.io/pixel-test/` – her progress is saved in your **private** repo `sagen-save`,
so she can switch between phone, laptop and iPad and carry on where she left off.

Replace `<you>` with your GitHub username and `pixel-test` with whatever neutral name you pick.

---

## One-time setup (≈15 min)

### 1. Git
Open PowerShell and run `git --version`. If it says "not recognized", install Git from https://git-scm.com/download/win and open a new PowerShell.

### 2. Two repos on github.com
1. **New repository** → name `pixel-test` → **Public** → don't add a README → Create.
2. **New repository** → name `sagen-save` → **Private** → don't add a README → Create.
   (Leave it empty. The game creates `save.json` itself the first time.)

### 3. Turn on Pages
`pixel-test` → **Settings → Pages** → under *Build and deployment*, set **Source: GitHub Actions**.

### 4. Push the code
In PowerShell:
```powershell
cd "$HOME\Desktop\sagen-kolde-spor\sagen"
mkdir .github\workflows -Force ; Move-Item deploy.yml .github\workflows\deploy.yml
git init -b main
git add .
git commit -m "Sagen: Kolde Spor"
git remote add origin https://github.com/<you>/pixel-test.git
git push -u origin main

git checkout -b dev        # your work branch for new levels
git push -u origin dev
```
Open the **Actions** tab of `pixel-test`: the "Deploy" run takes about 1 minute. When it's green, the site is live at
`https://<you>.github.io/pixel-test/`. If a run failed because Pages wasn't on yet: Actions → Deploy → **Run workflow**.

### 5. The save key (a token that can only touch `sagen-save`)
1. Go to https://github.com/settings/personal-access-tokens/new (Fine-grained token).
2. Name: `sagen save`. Expiration: **Custom → 31 Jan 2027**.
3. Repository access: **Only select repositories → `sagen-save`**.
4. Permissions → Repository permissions → **Contents: Read and write**. Leave everything else as it is.
5. **Generate token** and copy it (`github_pat_…`). GitHub only shows it once.

### 6. Her personal link
```
https://<you>.github.io/pixel-test/#k=github_pat_XXXXXXXX
```
- Check it once in a **private/incognito window**: after a few seconds a small "☁ Forbundet – dit spil gemmes online" appears in the bottom right, and `save.json` shows up in `sagen-save`. Close the window again so your own browser doesn't keep her key.
- Give her the link (QR code, text, or written on a card). She opens it once on each device; after that the device remembers it, and the plain address works too.
- Never commit the token to any repo or paste it in an issue. If it leaks: delete it on GitHub, make a new one, and give her a new link.

---

## Building new levels while she plays

| URL | Built from | Save |
|---|---|---|
| `…/pixel-test/` | `main` | **Hers**, in the cloud |
| `…/pixel-test/test/` | `dev` | Your own (this browser only); every built day open |
| `…/pixel-test/test-solved/` | `dev` | Your own; every built day already solved |

Daily routine:
```powershell
git checkout dev
npm run dev                 # build day 8 locally
git add . ; git commit -m "Dag 8" ; git push     # → /test/ updates in ~1 min, her site untouched
```
When a day is ready (any time before it opens; future days stay locked by date anyway):
```powershell
git checkout main
git merge dev
git push                    # → her site updates in ~1 min
git checkout dev
```

**Rules so her save keeps working**
- Never rename or remove existing flags, `state` keys or clue `day` numbers. Adding new ones is fine.
- Test links (`?dag=…`, `?nulstil`) and the `/test` sites never read or write her cloud save.
- If she's mid-game when you deploy, nothing breaks. She gets the new version on her next reload.

## If something goes wrong
- **Her progress looks wrong:** every save is a commit in `sagen-save`. Open the history of `save.json`, find a good version, and restore it (copy its content back, or `git revert`).
- **"☁ Linket virker ikke"**: the token has expired or been deleted. Make a new one (step 5) and send her a new link.
- **"☁ Offline"**: no internet. She can keep playing, it saves on the device and uploads next time she's online.
- **Two devices at once:** fine. The game merges and keeps the furthest progress (a day solved anywhere counts as solved).
