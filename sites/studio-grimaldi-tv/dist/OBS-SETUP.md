# Grimaldi Studio — Live Overlay Setup

Three files, three jobs:
- `overlay-host.html` → browser source for Scene 1 (you, solo)
- `overlay-guest.html` → browser source for Scene 2 (guest / screen capture)
- `control.html` → your private control panel (not seen by viewers, don't add this to OBS)

## 1. Deploy the files
Drop all three onto studio.grimaldi.tv (or any static host) so they have public URLs, e.g.:
- `https://studio.grimaldi.tv/overlay-host.html`
- `https://studio.grimaldi.tv/overlay-guest.html`
- `https://studio.grimaldi.tv/control.html`

## 2. Build Scene 1 (Host)
1. Add source → **Video Capture Device** → select your webcam.
2. Add source → **Browser Source** → URL: your `overlay-host.html` link → Width `1920` Height `1080` → check "Shutdown source when not visible" **off**, check "Refresh browser when scene becomes active" **on**.
3. Stack the Browser Source above the webcam in the sources list (top = front).

## 3. Build Scene 2 (Guest / Screen)
1. Add source → **Window Capture** → select your Google Meet window (open Meet first so it shows in the list).
2. Add source → **Browser Source** → URL: your `overlay-guest.html` link → same 1920x1080 settings.
3. Stack the Browser Source above the Window Capture.

## 4. Run the show
- Open `control.html` in a normal browser tab (phone or second monitor works great) and log in with your existing studio.grimaldi.tv account.
- Type in the host/guest name, ticker text, sponsor text as needed, flip the toggles, hit **Push Live** — both overlays update in OBS within about a second, no need to touch OBS itself.
- The Scene 1 / Scene 2 buttons in the control panel are just for your own reference — you still switch which scene is on air using OBS's own scene list or Streamlabs.
- Guest lower third only appears once you type a guest name — leave it blank between guests and it stays hidden.

## Notes
- Both overlays are transparent outside the graphics — safe to layer over any camera/capture source.
- If a browser source ever looks frozen mid-show, right-click it in OBS → **Refresh**.
