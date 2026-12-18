# Testing Shortdesc helper (any wiki)

For day-to-day development, prefer the local `npm start` + `test.wikipedia.org` workflow in the [README](README.md). Use this **user-page** method when you need to try a build on a production wiki (enwiki, bnwiki, etc.) before the gadget is updated on-wiki.

Works with local `{{Short description}}` and/or Wikidata-only setups.

## 1. Disable the stock gadget

Preferences → Gadgets → uncheck **Shortdesc helper** (or the local equivalent), Save.

If you still have a personal import, remove lines like:

```js
mw.loader.load( '//en.wikipedia.org/w/load.php?modules=ext.gadget.Shortdesc-helper' );
```

from [`Special:MyPage/common.js`](https://www.mediawiki.org/wiki/Special:MyPage/common.js) on that wiki.

## 2. Upload the fixed files to your user space

Create (or edit) these pages and paste the **full** contents from this repo:

| Local file | Wiki page |
|------------|-----------|
| `src/Shortdesc-helper.js` | `User:YOURNAME/Shortdesc-helper.js` |
| `src/Shortdesc-helper.css` | `User:YOURNAME/Shortdesc-helper.css` |

## 3. Add this to `common.js`

Replace `YOURNAME` with your user name. Also load **libSettings** (required for the settings gear). On non-enwiki you may need the enwiki libSettings URL as below, or your wiki’s local copy if it exists.

```js
/**
 * DEV: Shortdesc helper (CAPTCHA / save fixes)
 * Remove this block after the official gadget is updated.
 */
mw.loader.using( [ 'mediawiki.util', 'mediawiki.api' ] ).then( function () {
	mw.loader.load( '/w/index.php?title=User:YOURNAME/Shortdesc-helper.css&action=raw&ctype=text/css', 'text/css' );

	mw.loader.getScript( 'https://en.wikipedia.org/w/load.php?modules=ext.gadget.libSettings' ).then( function () {
		return mw.loader.getScript(
			'/w/index.php?title=User:YOURNAME/Shortdesc-helper.js&action=raw&ctype=text/javascript'
		);
	} ).catch( function ( err ) {
		mw.notify( 'Shortdesc helper DEV failed to load: ' + err, { type: 'error' } );
	} );
} );
```

## 4. What to verify

On a page with a Wikidata item (and, on enwiki, with or without a local short description):

1. Open the description editor, enter text, click **Save** once.
2. Invisible hCaptcha (usual WMF case — no puzzle):
   - Status should say the security check is finishing; save should complete without a second click.
   - If auto-finish cannot complete: calm “click Save again” status — use the **same** Save button.
3. Success: short “saved” notice.
   - Wikidata-only wikis: description updates in place (no full-page reload).
   - Local `{{Short description}}` edits: page may reload so the article lead updates.
4. Hard-refresh if the old script still runs: `Ctrl+Shift+R` / `Ctrl+F5`.

## 5. Cleanup

Remove the `common.js` block and the two user subpages when finished. Re-enable the official gadget after it is updated.
