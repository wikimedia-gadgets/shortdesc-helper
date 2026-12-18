'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const vm = require( 'node:vm' );
const { execFileSync } = require( 'node:child_process' );

const ROOT = path.resolve( __dirname, '..' );
const SOURCE = fs.readFileSync( path.join( ROOT, 'src', 'Shortdesc-helper.js' ), 'utf8' );

/**
 * Load Shortdesc-helper.js in a lightweight sandbox without auto-running main().
 *
 * @return {Object} The gadget's window.sdh object
 */
function loadGadget() {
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
	return context.sdh;
}

/**
 * Minimal jQuery-like node wrapper for testing isShortdescInLead()
 * without requiring jsdom or external dependencies.
 *
 * @param {string} tag Tag name, e.g. 'div'
 * @param {Object} [attrs] Attributes, e.g. { class: 'shortdescription' }
 * @param {Object[]} [children] Child nodes made by makeNode()
 * @return {Object} Node
 */
function makeNode( tag, attrs, children ) {
	return {
		tag: tag.toLowerCase(),
		attrs: attrs || {},
		children: children || []
	};
}

function matchesSelector( node, selector ) {
	return selector.split( ',' ).map( ( s ) => s.trim() ).some( ( part ) => {
		if ( part === '.shortdescription' ) {
			return ( node.attrs.class || '' ).split( /\s+/ ).includes( 'shortdescription' );
		}
		if ( part === '.mw-heading2' ) {
			return ( node.attrs.class || '' ).split( /\s+/ ).includes( 'mw-heading2' );
		}
		if ( part === 'h2' ) {
			return node.tag === 'h2';
		}
		if ( part === 'section[data-mw-section-id="0"]' ) {
			return node.tag === 'section' && node.attrs[ 'data-mw-section-id' ] === '0';
		}
		return false;
	} );
}

function collectDescendants( nodes, selector, out ) {
	for ( const n of nodes ) {
		for ( const child of n.children ) {
			if ( matchesSelector( child, selector ) ) {
				out.push( child );
			}
			collectDescendants( [ child ], selector, out );
		}
	}
	return out;
}

function wrap( nodes, parentChildren ) {
	const arr = Array.isArray( nodes ) ? nodes : [ nodes ];
	return {
		length: arr.length,
		nodes: arr,
		children( sel ) {
			const res = [];
			for ( const n of arr ) {
				for ( const c of n.children ) {
					if ( !sel || matchesSelector( c, sel ) ) {
						res.push( c );
					}
				}
			}
			return wrap( res, arr.length === 1 ? arr[ 0 ].children : null );
		},
		first() {
			return wrap( arr.slice( 0, 1 ), parentChildren );
		},
		prevAll() {
			if ( !parentChildren || arr.length === 0 ) {
				return wrap( [] );
			}
			const idx = parentChildren.indexOf( arr[ 0 ] );
			return wrap( idx > 0 ? parentChildren.slice( 0, idx ).reverse() : [] );
		},
		filter( sel ) {
			return wrap( arr.filter( ( n ) => matchesSelector( n, sel ) ) );
		},
		find( sel ) {
			return wrap( collectDescendants( arr, sel, [] ) );
		},
		add( other ) {
			return wrap( arr.concat( other.nodes || [] ) );
		}
	};
}

const sdh = loadGadget();
const { utils } = sdh;

test( 'PATTERN matches spaces, underscores, and case variations', () => {
	const cases = [
		[ '{{Short description|American actor}}', 'American actor' ],
		[ '{{short description|American actor}}', 'American actor' ],
		[ '{{Short_description|American actor}}', 'American actor' ],
		[ '{{short_description|American actor}}', 'American actor' ],
		[ '{{ Short  description |American actor}}', 'American actor' ],
		[ '{{Short_description|none}}', 'none' ]
	];
	for ( const [ input, expected ] of cases ) {
		const match = input.match( utils.PATTERN );
		assert.ok( match, `Expected PATTERN to match: ${ input }` );
		assert.equal( match[ 1 ], expected );
	}
	assert.equal( '{{Infobox person|name=Test}}'.match( utils.PATTERN ), null );
} );

test( 'replaceShortdescInWikitext preserves $1, $&, and $$ literally', () => {
	const oldWiki = '{{Short description|U.S. one-dollar coin (1849–1889)}}\nArticle body.';
	const replacement = '{{Short description|Gold $1 coin of the United States}}';
	const result = utils.replaceShortdescInWikitext( oldWiki, replacement );
	assert.equal(
		result,
		'{{Short description|Gold $1 coin of the United States}}\nArticle body.'
	);

	const result2 = utils.replaceShortdescInWikitext(
		'{{Short_description|Old}}',
		'{{Short description|Gold $10 & $& $$ coin}}'
	);
	assert.equal( result2, '{{Short description|Gold $10 & $& $$ coin}}' );
} );

test( 'sanitizeDescription normalizes date dashes and invisible spaces without breaking ZWNJ/ZWJ', () => {
	// Date range hyphen -> en dash
	assert.equal(
		utils.sanitizeDescription( 'American singer (1950-2020)' ),
		'American singer (1950–2020)'
	);
	// Train locomotive wheel arrangement preserved (PR #16)
	assert.equal(
		utils.sanitizeDescription( 'Austrian 0-12-0T rack locomotives' ),
		'Austrian 0-12-0T rack locomotives'
	);
	// NBSP, thin space, hair space, narrow NBSP -> regular space (Issue #17 / PR #19)
	assert.equal(
		utils.sanitizeDescription( 'French\u00A0painter\u2009and\u200Asculptor\u202F(1800-1850)' ),
		'French painter and sculptor (1800–1850)'
	);
	// Zero-width space and BOM stripped
	assert.equal(
		utils.sanitizeDescription( '\uFEFFGerman\u200B physicist' ),
		'German physicist'
	);
	// ZWNJ (\u200C) and ZWJ (\u200D) preserved for Persian/Bengali/Malayalam/emoji wikis
	assert.equal(
		utils.sanitizeDescription( 'می\u200Cشود and \u09B0\u200D\u09CD\u09AF' ),
		'می\u200Cشود and \u09B0\u200D\u09CD\u09AF'
	);
} );

test( 'isShortdescInLead detects Parsoid <section data-mw-section-id="0">', () => {
	const sdDiv = makeNode( 'div', { class: 'shortdescription nomobile' } );
	const parsoidInLead = makeNode( 'div', { class: 'mw-parser-output' }, [
		makeNode( 'section', { 'data-mw-section-id': '0' }, [ sdDiv, makeNode( 'p' ) ] ),
		makeNode( 'section', { 'data-mw-section-id': '1' }, [ makeNode( 'h2' ) ] )
	] );
	assert.equal( utils.isShortdescInLead( wrap( parsoidInLead ) ), true );

	const parsoidInLaterSection = makeNode( 'div', { class: 'mw-parser-output' }, [
		makeNode( 'section', { 'data-mw-section-id': '0' }, [ makeNode( 'p' ) ] ),
		makeNode( 'section', { 'data-mw-section-id': '1' }, [ makeNode( 'h2' ), sdDiv ] )
	] );
	assert.equal( utils.isShortdescInLead( wrap( parsoidInLaterSection ) ), false );
} );

test( 'isShortdescInLead detects legacy parser .mw-heading2, bare h2, and headingless stubs', () => {
	const sdDiv = makeNode( 'div', { class: 'shortdescription' } );
	const mwHeading2 = makeNode( 'div', { class: 'mw-heading mw-heading2' }, [ makeNode( 'h2' ) ] );

	// Direct child before .mw-heading2
	const legacyDirect = makeNode( 'div', { class: 'mw-parser-output' }, [
		sdDiv,
		makeNode( 'p' ),
		mwHeading2
	] );
	assert.equal( utils.isShortdescInLead( wrap( legacyDirect ) ), true );

	// Nested inside infobox before .mw-heading2
	const legacyNested = makeNode( 'div', { class: 'mw-parser-output' }, [
		makeNode( 'table', { class: 'infobox' }, [ sdDiv ] ),
		mwHeading2
	] );
	assert.equal( utils.isShortdescInLead( wrap( legacyNested ) ), true );

	// Only after .mw-heading2
	const legacyAfter = makeNode( 'div', { class: 'mw-parser-output' }, [
		makeNode( 'p' ),
		mwHeading2,
		sdDiv
	] );
	assert.equal( utils.isShortdescInLead( wrap( legacyAfter ) ), false );

	// Bare h2
	const legacyBareH2 = makeNode( 'div', { class: 'mw-parser-output' }, [
		sdDiv,
		makeNode( 'h2' )
	] );
	assert.equal( utils.isShortdescInLead( wrap( legacyBareH2 ) ), true );

	// Stub article with no headings at all
	const stubWithSD = makeNode( 'div', { class: 'mw-parser-output' }, [
		sdDiv,
		makeNode( 'p' )
	] );
	assert.equal( utils.isShortdescInLead( wrap( stubWithSD ) ), true );

	// Stub article with no short description
	const stubWithoutSD = makeNode( 'div', { class: 'mw-parser-output' }, [
		makeNode( 'p' )
	] );
	assert.equal( utils.isShortdescInLead( wrap( stubWithoutSD ) ), false );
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
