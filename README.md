# Beer counter

Two numbers and a +1 button, for your phone: the all-time total over the day's count.

- +1 adds a beer to the date in the top right. Undo shows for a few seconds after.
- The date rolls over at midnight. Pick another day from the menu to log late.
- Tap the numbers for a calendar of beers by day, where any past day can be fixed.
- Works offline. There is no account and no server.

## Your data

Counts are saved in the browser on your device and never leave it. Clearing the
site's data or deleting the Home Screen app deletes them, so use Back up in the
calendar now and then. On an iPhone the Home Screen app and Safari keep separate
data: add the app to the Home Screen first and log only there.

## Working on it

Plain HTML, CSS and JavaScript with no dependencies. Needs Node 22.

    npm test        # logic tests
    npm run build   # writes dist/ with the offline worker filled in

Every push to `main` is tested and published to GitHub Pages.

Fonts: Bowlby One and Figtree, both under the SIL Open Font License.
