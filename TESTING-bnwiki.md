# Testing Shortdesc helper v3.6.2 (bnwiki / enwiki)

Use this **before** the gadget is updated on-wiki. It loads the fixed script from your user page instead of the stock gadget.

## 1. Disable the stock gadget

**bn.wikipedia.org** → Preferences → Gadgets → uncheck  
**Shortdesc helper** (or equivalent), Save.

If you still have a personal import, remove lines like:

```js
mw.loader.load( '//en.wikipedia.org/w/load.php?modules=ext.gadget.Shortdesc-helper' );
```

from [`Special:MyPage/common.js`](https://bn.wikipedia.org/wiki/Special:MyPage/common.js).

## 2. Upload the fixed files to your user space

Create (or edit) these pages and paste the **full** contents from this repo:

| Local file | Wiki page |
|------------|-----------|
| `Shortdesc-helper.js` | `User:YOURNAME/Shortdesc-helper.js` |
| `Shortdesc-helper.css` | `User:YOURNAME/Shortdesc-helper.css` |

Example for user `Sadikul Masduq` on bnwiki:

- https://bn.wikipedia.org/wiki/User:Sadikul_Masduq/Shortdesc-helper.js
- https://bn.wikipedia.org/wiki/User:Sadikul_Masduq/Shortdesc-helper.css

## 3. Add this to `common.js`

Replace `Sadikul_Masduq` if needed. Also load **libSettings** (required for the settings gear).

```js
/**
 * DEV: Shortdesc helper v3.6.2 (quiet CAPTCHA + no reload on WD save)
 * Remove this block after the official gadget is updated.
 */
mw.loader.using( [ 'mediawiki.util', 'mediawiki.api' ] ).then( function () {
	mw.loader.load( '/w/index.php?title=User:Sadikul_Masduq/Shortdesc-helper.css&action=raw&ctype=text/css', 'text/css' );

	mw.loader.getScript( 'https://en.wikipedia.org/w/load.php?modules=ext.gadget.libSettings' ).then( function () {
		return mw.loader.getScript(
			'/w/index.php?title=User:Sadikul_Masduq/Shortdesc-helper.js&action=raw&ctype=text/javascript'
		);
	} ).catch( function ( err ) {
		mw.notify( 'Shortdesc helper DEV failed to load: ' + err, { type: 'error' } );
	} );
} );
```

## 4. What to verify

On a page with a Wikidata item (e.g. a school article):

1. Open the description editor, enter text, click **সংরক্ষণ / Save** once.
2. Invisible hCaptcha (usual WMF case — no puzzle):
   - Status should say security check is finishing; save should complete without a second click.
   - If auto-finish cannot complete: calm “click Save again” status — use the **same** Save button (no extra blue button).
3. Success: short “saved” notice; description updates in place (no full-page reload on bnwiki).
4. Hard-refresh if the old script still runs: `Ctrl+Shift+R` / `Ctrl+F5`.

## 5. Cleanup

Remove the `common.js` block and the two user subpages when finished. Re-enable the official gadget after it is updated.
