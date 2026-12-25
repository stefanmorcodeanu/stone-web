# Stone landing page

The website for Stone, a focus app for iPhone and Android. Plain HTML, CSS and a little JavaScript, served by GitHub Pages as it is. No build step, no cookies, no analytics, nothing loaded from other servers.

## Run it

Serve the folder **above** this one, so the address has `/stone-web/` in it like the real site:

```bash
cd .. && python3 -m http.server 8000
```

Then open <http://localhost:8000/stone-web/>. Add `?platform=ios` or `?platform=android` to see each version.

## Set the links

Everything is in `CONFIG` at the top of `js/main.js`: App Store, Google Play, contact email, terms. While a value is empty, the store buttons open a small "Coming soon" message and the footer link stays out.

When the stores are live, also change the store buttons in `index.html` from `<button popovertarget=...>` to `<a href=...>`, for visitors without JavaScript. When you set a contact email, also add the Contact section to `privacy.html`.

## Replace a screenshot

1. Put the new picture in `tools/masters/` with the same name and proportions, for example `ios-today.webp`. WebP, PNG and JPEG work; delete the old file if the extension changes.
2. Make the shipped sizes:

   ```bash
   cd tools && npm install && npm run images -- ios-today
   ```

3. Commit the master and the new files in `assets/img/`.

Update the `alt` text in `index.html` if the screen shows something different.

## Features that differ by platform

Elements with the class `for-ios` or `for-android` show only on that version. Milestones are `for-ios` because the Android app does not have them yet. Computers show the iPhone version.

## Use your own domain

1. In the repo, open Settings > Pages and enter the domain. GitHub adds a `CNAME` file.
2. At your domain provider, point the domain to GitHub Pages ([GitHub's guide](https://docs.github.com/pages/configuring-a-custom-domain-for-your-github-pages-site)).
3. Replace `https://stefanmorcodeanu.github.io/stone-web/` with the new address in `index.html`, `privacy.html` and `404.html`.
