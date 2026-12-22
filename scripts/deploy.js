#!/usr/bin/env node
'use strict';

/**
 * Deploy Shortdesc helper gadget files to a Wikimedia wiki.
 *
 * Compatible with https://gadget-deploy.toolforge.org/ (reads API_URL and ACCESS_TOKEN
 * environment variables and runs non-interactively via `npm run deploy`).
 *
 * Also supports CLI flags for local use:
 *   node scripts/deploy.js --site testwiki --accessToken <token>
 *   node scripts/deploy.js --site testwiki --dry-run
 */

const fs = require( 'fs' );
const path = require( 'path' );
const { execFileSync } = require( 'child_process' );

const ROOT = path.resolve( __dirname, '..' );
const USER_AGENT = 'shortdesc-helper-deploy/1.0 (https://github.com/wikimedia-gadgets/shortdesc-helper)';

const TARGETS = {
	'src/Shortdesc-helper.js': 'Shortdesc-helper.js',
	'src/Shortdesc-helper.css': 'Shortdesc-helper.css',
	'src/Shortdesc-helper-pagestyles-vector.css': 'Shortdesc-helper-pagestyles-vector.css'
};

function fail( msg ) {
	throw new Error( msg );
}

function readCredentialsFromFile() {
	const credPath = path.join( __dirname, 'credentials.json' );
	if ( !fs.existsSync( credPath ) ) {
		return {};
	}
	try {
		return JSON.parse( fs.readFileSync( credPath, 'utf8' ) );
	} catch ( err ) {
		fail( 'Failed to parse scripts/credentials.json: ' + err.message );
	}
}

function readCredentialsFromEnv() {
	const creds = {};
	if ( process.env.API_URL ) {
		creds.site = process.env.API_URL;
	}
	if ( process.env.ACCESS_TOKEN ) {
		creds.accessToken = process.env.ACCESS_TOKEN;
	}
	return creds;
}

function parseArgs( argv ) {
	const opts = {};
	for ( let i = 0; i < argv.length; i++ ) {
		const arg = argv[ i ];
		if ( arg === '--dry-run' ) {
			opts.dryRun = true;
		} else if ( arg === '--site' || arg === '-s' ) {
			opts.site = argv[ ++i ];
		} else if ( arg === '--accessToken' || arg === '-a' ) {
			opts.accessToken = argv[ ++i ];
		} else if ( arg === '--base' || arg === '-b' ) {
			opts.base = argv[ ++i ];
		} else {
			fail( 'Unknown argument: ' + arg );
		}
	}
	return opts;
}

function resolveApiUrl( site ) {
	if ( !site ) {
		return null;
	}
	if ( site === 'enwiki' ) {
		return 'https://en.wikipedia.org/w/api.php';
	}
	if ( site === 'testwiki' ) {
		return 'https://test.wikipedia.org/w/api.php';
	}
	if ( /^https?:\/\/.+\/api\.php$/.test( site ) ) {
		return site;
	}
	return null;
}

function getGitInfo() {
	try {
		const branch = execFileSync( 'git', [ 'rev-parse', '--abbrev-ref', 'HEAD' ], { cwd: ROOT, encoding: 'utf8' } ).trim();
		const sha = execFileSync( 'git', [ 'rev-parse', '--short', 'HEAD' ], { cwd: ROOT, encoding: 'utf8' } ).trim();
		return { branch, sha };
	} catch ( err ) {
		return { branch: 'unknown', sha: 'unknown' };
	}
}

async function apiRequest( apiUrl, accessToken, params, isPost ) {
	const headers = {
		'User-Agent': USER_AGENT,
		Authorization: `Bearer ${ accessToken }`
	};
	const body = new URLSearchParams( Object.assign( { format: 'json', formatversion: '2' }, params ) );
	let res;
	if ( isPost ) {
		res = await fetch( apiUrl, { method: 'POST', headers, body } );
	} else {
		res = await fetch( `${ apiUrl }?${ body.toString() }`, { method: 'GET', headers } );
	}
	if ( !res.ok ) {
		throw new Error( `HTTP ${ res.status } ${ res.statusText }` );
	}
	const data = await res.json();
	if ( data.error ) {
		throw new Error( `MediaWiki API error (${ data.error.code }): ${ data.error.info }` );
	}
	return data;
}

async function main() {
	const conf = Object.assign(
		{ base: 'MediaWiki:Gadget-' },
		readCredentialsFromFile(),
		readCredentialsFromEnv(),
		parseArgs( process.argv.slice( 2 ) )
	);

	const apiUrl = resolveApiUrl( conf.site );
	if ( !apiUrl ) {
		fail( 'Missing or invalid site. Set API_URL, pass --site enwiki|testwiki|<api.php URL> or set "site" in scripts/credentials.json.' );
	}

	if ( !conf.dryRun && !conf.accessToken ) {
		fail( 'Missing OAuth2 accessToken. Set ACCESS_TOKEN, pass --accessToken or set "accessToken" in scripts/credentials.json.' );
	}

	const { branch, sha } = getGitInfo();
	const summary = `Updating Shortdesc helper: ${ branch } @ ${ sha }`;
	const hostname = new URL( apiUrl ).hostname;

	console.log( `Deploying Shortdesc helper (${ branch } @ ${ sha }) to ${ hostname } with base ${ conf.base }...` );

	if ( conf.dryRun ) {
		for ( const [ localFile, wikiFile ] of Object.entries( TARGETS ) ) {
			const fullPath = path.join( ROOT, localFile );
			// eslint-disable-next-line security/detect-non-literal-fs-filename -- path comes from a fixed list
			const size = fs.readFileSync( fullPath, 'utf8' ).length;
			console.log( `[dry-run] Would deploy ${ localFile } (${ size } chars) -> ${ conf.base }${ wikiFile }` );
		}
		console.log( `[dry-run] Summary: ${ summary }` );
		return;
	}

	const tokenResp = await apiRequest( apiUrl, conf.accessToken, {
		action: 'query',
		meta: 'tokens',
		type: 'csrf'
	}, false );
	const csrfToken = tokenResp.query.tokens.csrftoken;
	if ( !csrfToken || csrfToken === '+\\' ) {
		fail( 'Could not obtain a valid CSRF token (check OAuth2 access token and permissions).' );
	}

	for ( const [ localFile, wikiFile ] of Object.entries( TARGETS ) ) {
		const fullPath = path.join( ROOT, localFile );
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- path comes from a fixed list
		const content = fs.readFileSync( fullPath, 'utf8' );
		const title = conf.base + wikiFile;

		console.log( `Deploying ${ localFile } -> ${ title }...` );
		const editResp = await apiRequest( apiUrl, conf.accessToken, {
			action: 'edit',
			title,
			text: content,
			summary,
			assert: 'user',
			token: csrfToken
		}, true );

		if ( editResp.edit && editResp.edit.nochange ) {
			console.log( `\tNo change for ${ title }` );
		} else {
			console.log( `\tSaved ${ title } (rev ${ editResp.edit && editResp.edit.newrevid })` );
		}
	}

	console.log( `Shortdesc helper deployed to ${ hostname } successfully!` );
}

main().catch( ( err ) => {
	console.error( 'ERROR: ' + err.message );
	process.exitCode = 1;
} );
