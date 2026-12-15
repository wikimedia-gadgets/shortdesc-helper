#!/usr/bin/env node
'use strict';

const http = require( 'http' );
const fs = require( 'fs' );
const path = require( 'path' );

const PORT = Number( process.env.PORT ) || 5500;
const ROOT = path.resolve( __dirname, '..' );

const SERVED_FILES = {
	'/Shortdesc-helper.js': {
		file: path.join( ROOT, 'Shortdesc-helper.js' ),
		type: 'application/javascript; charset=utf-8'
	},
	'/Shortdesc-helper.css': {
		file: path.join( ROOT, 'Shortdesc-helper.css' ),
		type: 'text/css; charset=utf-8'
	},
	'/Shortdesc-helper-pagestyles-vector.css': {
		file: path.join( ROOT, 'Shortdesc-helper-pagestyles-vector.css' ),
		type: 'text/css; charset=utf-8'
	}
};

const server = http.createServer( ( req, res ) => {
	const urlPath = ( req.url || '/' ).split( '?' )[ 0 ];
	const entry = SERVED_FILES[ urlPath ];

	// CORS + Private Network Access headers so Wikipedia pages can load localhost scripts
	res.setHeader( 'Access-Control-Allow-Origin', '*' );
	res.setHeader( 'Access-Control-Allow-Private-Network', 'true' );
	res.setHeader( 'Cache-Control', 'no-store' );

	if ( req.method === 'OPTIONS' ) {
		res.writeHead( 204 );
		res.end();
		return;
	}

	if ( !entry ) {
		res.writeHead( 404, { 'Content-Type': 'text/plain; charset=utf-8' } );
		res.end( 'Not found. Available endpoints:\n' + Object.keys( SERVED_FILES ).join( '\n' ) + '\n' );
		return;
	}

	fs.readFile( entry.file, 'utf8', ( err, content ) => {
		if ( err ) {
			res.writeHead( 500, { 'Content-Type': 'text/plain; charset=utf-8' } );
			res.end( 'Error reading file: ' + err.message );
			return;
		}
		res.writeHead( 200, { 'Content-Type': entry.type } );
		res.end( content );
	} );
} );

server.listen( PORT, '127.0.0.1', () => {
	console.log( `Shortdesc helper dev server listening at http://localhost:${ PORT }` );
	console.log( '\nAdd this once to your test.wikipedia.org Special:MyPage/common.js (with the on-wiki gadget disabled):' );
	console.log( '----------------------------------------------------------------------' );
	console.log( 'window.sdh = { onlyEditWikidata: false }; // set true to test Wikidata-only mode' );
	console.log( "mw.loader.using( [ 'mediawiki.api', 'user.options', 'mediawiki.util' ] ).then( function () {" );
	console.log( "\tmw.loader.getScript( 'https://en.wikipedia.org/w/index.php?title=MediaWiki:Gadget-libSettings.js&action=raw&ctype=text/javascript' ).then( function () {" );
	console.log( `\t\tmw.loader.load( 'http://localhost:${ PORT }/Shortdesc-helper.css', 'text/css' );` );
	console.log( `\t\tmw.loader.load( 'http://localhost:${ PORT }/Shortdesc-helper.js' );` );
	console.log( '\t} );' );
	console.log( '} );' );
	console.log( '----------------------------------------------------------------------' );
} );
