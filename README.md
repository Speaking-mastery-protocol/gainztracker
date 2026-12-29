# gainztracker

Hybrid calisthenics workout tracker. Open https://speaking-mastery-protocol.github.io/gainztracker/ on a phone and add it to the home screen. It then opens with no signal.

- `index.html` is the whole app. Workouts are stored on the device, not on a server. Use Settings to back up, restore, or copy the history into Google Sheets.
- `sw.js` keeps the offline copy. Raise its cache number when icons, fonts or the manifest change.
- `old/` is the previous version of the app.
- The fonts, Cormorant Garamond and Montserrat, are under the SIL Open Font License.
