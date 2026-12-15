# shortdesc-helper

Gadget on the English Wikipedia (and usable on other Wikimedia wikis via Wikidata) for viewing, adding, editing, and importing short descriptions. See [Wikipedia:Shortdesc helper](https://en.wikipedia.org/wiki/Wikipedia:Shortdesc_helper). Uses [libSettings](https://github.com/wikimedia-gadgets/libSettings) for settings.

![](https://raw.githubusercontent.com/wikimedia-gadgets/shortdesc-helper/master/Shortdesc_helper_editing_screenshot.png)

## Local development & QA on `test.wikipedia.org`

1. Start the local dev server:
   ```bash
   npm start
   ```
   This serves `Shortdesc-helper.js` and `Shortdesc-helper.css` at `http://localhost:5500` with caching disabled.

2. On `test.wikipedia.org`, disable the on-wiki **Shortdesc helper** gadget in Preferences, and add the following **once** to your `Special:MyPage/common.js`:
   ```js
   // Set false to test enwiki local {{Short description}} mode on testwiki,
   // or true to test Wikidata-only mode (used by non-enwiki wikis).
   window.sdh = { onlyEditWikidata: false };
   mw.loader.using( [ 'mediawiki.api', 'user.options', 'mediawiki.util' ] ).then( function () {
   	mw.loader.getScript( 'https://en.wikipedia.org/w/index.php?title=MediaWiki:Gadget-libSettings.js&action=raw&ctype=text/javascript' ).then( function () {
   		mw.loader.load( 'http://localhost:5500/Shortdesc-helper.css', 'text/css' );
   		mw.loader.load( 'http://localhost:5500/Shortdesc-helper.js' );
   	} );
   } );
   ```

3. Edit files locally and refresh any article on `test.wikipedia.org` to test immediately.

## Running tests & lint

```bash
npm test
npm run lint
```

## Deployment

### Via Gadget Deploy (recommended)

Once registered in [wikimedia-gadgets/gadget-deploy](https://github.com/wikimedia-gadgets/gadget-deploy), any interface administrator can deploy `master` to `testwiki` or `enwiki` via OAuth at **https://gadget-deploy.toolforge.org/**.

### Via CLI

Create `scripts/credentials.json` (git-ignored) with an OAuth 2 access token:

```json
{
  "site": "testwiki",
  "accessToken": "<your-oauth2-access-token>"
}
```

Then run:

```bash
npm run deploy
```

You can also verify targets without editing using:

```bash
node scripts/deploy.js --site testwiki --dry-run
```

## Notes for maintainers

- All changes should go through GitHub PRs rather than un-synced on-wiki interface-protected edit requests.
- Use **Squash and merge** so `master` history stays clean.
