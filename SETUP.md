# Putting Kelle on your website

Two parts. First the tool goes on GitHub Pages, which gives it a web address.
Then that address goes into your Wix page.

Everything stays in the person's own browser. Nothing is sent anywhere.

---

## Part 1: GitHub Pages (about 10 minutes, once)

1. **Make a free account** at github.com, if you do not have one.
2. **Make a new repository.**
   - Click the **+** at the top right, then **New repository**.
   - Name it something short, for example `kelle`.
   - Choose **Public**. Free GitHub Pages needs a public repository, so the files can be seen by anyone, but people's answers never are.
   - Tick **Add a README file**, then **Create repository**.
3. **Upload the files.**
   - In the repository, click **Add file**, then **Upload files**.
   - Open this folder on your computer and select **everything inside it**: `index.html`, `.nojekyll`, `SETUP.md`, `README.md`, and the folders `css`, `js`, `fonts` and `career`.
   - Drag them all into the upload box. Chrome and Edge keep the folders. Check that `career`, `css`, `js` and `fonts` appear as folders.
   - The `.nojekyll` file can be hidden on your computer. If you cannot see it, that is fine. The site works without it.
   - Click **Commit changes**.
4. **Turn on Pages.**
   - Click **Settings**, then **Pages** in the left menu.
   - Under **Branch**, choose **main** and **/ (root)**, then **Save**.
   - Wait a minute or two, then refresh. You will see: *Your site is live at* `https://YOUR-NAME.github.io/kelle/`
5. **Check it.** Open that address in a new tab. Kelle should greet you.

**Updating later:** upload changed files the same way. They replace the old ones. The site updates within a few minutes.

---

## Part 2: Wix (about 5 minutes)

1. **Make a page for Kelle.** Kelle works best with a page to itself.
2. **Add the embed.**
   - In the Wix Editor, click **Add Elements** (+), then **Embed Code**, then **Embed a site**.
   - Click **Enter Website Address** and paste your GitHub address, for example `https://YOUR-NAME.github.io/kelle/`. It must start with `https`.
   - Click **Apply**.
3. **Size it (desktop).**
   - Stretch the element to the full width of the page.
   - Make it tall: about **900 pixels**. The tool has its own scrolling inside.
4. **Size it (mobile).**
   - Switch to the mobile editor (the phone icon at the top).
   - Select the embed and make it full width and about **750 pixels** tall.
   - If it looks cramped, it is fine to make it taller.
5. **Publish** and check the page on your phone.

---

## Things to know when it is inside Wix

- **"Open full screen".** When Kelle is inside your Wix page, a small "Open full screen" link appears at the top. It opens the same tool on its own, which is the comfortable way on a phone.
- **Links out.** "Book a 1-2-1 with Kelle Studio" and "Visit askam.co" open in a new tab, so people do not end up browsing inside the frame.
- **The breathing screen** fills the Kelle area, not the whole browser. For a fully immersive breath, people can use "Open full screen".
- **"Keep it on this device"** may not work in some browsers when Kelle is inside another site (Safari in particular can block it). The tool still works; the map just is not kept. "Open full screen" avoids this.
- **Downloads** (the summary, and the PDF in the work path) should work, but please check them once on your live page.

---

## Changing the links later

Open `js/growth.js` and find this line near the top:

```
var LINKS = { book: 'https://www.askam.co/book-online', askam: 'https://www.askam.co' };
```

Change the addresses, keep the quote marks, and upload the file again.

## Please check before going live

- Read through all the wording, especially the feelings, thoughts, kindness lines and the deeper question.
- Try it on an iPhone and an Android phone, and if you can, with VoiceOver or TalkBack.
- The support line names Samaritans (UK, 116 123). If your audience is wider, consider adding a line for other countries.
