'use strict';

const wikimedia = require( 'eslint-config-wikimedia/flat' );

module.exports = [
	...wikimedia( 'client', 'jquery' ),
	{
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
];
