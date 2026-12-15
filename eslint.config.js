'use strict';

const { defineConfig } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );

module.exports = defineConfig( [
	// Code which runs in MediaWiki
	{
		files: [ 'Shortdesc-helper.js' ],
		extends: [ wikimedia( 'client', 'jquery' ) ],
		languageOptions: {
			globals: {
				mw: 'readonly',
				OO: 'readonly',
				Clicky: 'readonly',
				InfoClickyPopup: 'readonly'
			}
		},
		rules: {
			'one-var': 'off',
			'no-var': 'off',
			'prefer-arrow-callback': 'off',
			'unicorn/prefer-includes': 'off'
		}
	}
] );
