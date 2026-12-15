'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const vm = require( 'node:vm' );
const { execFileSync } = require( 'node:child_process' );

const ROOT = path.resolve( __dirname, '..' );
const SOURCE = fs.readFileSync( path.join( ROOT, 'Shortdesc-helper.js' ), 'utf8' );

test( 'Shortdesc-helper.js loads cleanly and initializes messages', () => {
	const messages = {};
	const context = {
		window: {},
		$: () => ( { length: 0 } ),
		mw: {
			config: {
				get: ( key ) => ( key === 'wgIsArticle' ? false : null )
			},
			messages: {
				set: ( obj ) => Object.assign( messages, obj || {} )
			},
			msg: ( key ) => messages[ key ] || key
		}
	};
	context.window = context;
	vm.runInNewContext( SOURCE, context, { filename: 'Shortdesc-helper.js' } );
	assert.equal( typeof context.sdh.initMessages, 'function' );
	assert.equal( typeof context.sdh.main, 'function' );
	context.sdh.initMessages();
	assert.ok( messages[ 'sdh-add-label' ] );
} );

test( 'deploy.js --dry-run validates targets without making network calls', () => {
	const output = execFileSync(
		process.execPath,
		[ path.join( ROOT, 'scripts/deploy.js' ), '--site', 'testwiki', '--dry-run' ],
		{ encoding: 'utf8' }
	);
	assert.match( output, /MediaWiki:Gadget-Shortdesc-helper\.js/ );
	assert.match( output, /MediaWiki:Gadget-Shortdesc-helper\.css/ );
	assert.match( output, /MediaWiki:Gadget-Shortdesc-helper-pagestyles-vector\.css/ );
} );
