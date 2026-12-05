// <nowiki>
/*  _____________________________________________________________________________
 * |                                                                             |
 * |                    === WARNING: GLOBAL GADGET FILE ===                      |
 * |                  Changes to this page affect many users.                    |
 * | Please discuss changes on the talk page or on [[WT:Gadget]] before editing. |
 * |_____________________________________________________________________________|
 *
 */
/**
 * Shortdesc helper: v3.6.2
 * Documentation at en.wikipedia.org/wiki/Wikipedia:Shortdesc_helper
 * The documentation includes instructions for using this gadget on other wikis.
 * Shows short descriptions, and allows importing wikidata descriptions, adding descriptions,
 * and easier editing of them by giving buttons and inputbox for doing so.
 * Forked from [[MediaWiki:Gadget-Page descriptions.js]] written by the TheDJ.
 *
 * v3.6.2: Wikidata-only saves update the UI in place (no full-page reload).
 * v3.6.1: Quiet invisible-hCaptcha UX — auto-finish when possible; same Save button fallback.
 * v3.6.0: hCaptcha / ConfirmEdit CaptchaWidget, clearer API errors, retry-safe edit UI,
 * Wikipedia vs Wikidata partial-success handling, network/permission hardening.
 */
'use strict';
window.sdh = window.sdh || {};

/**
 * Set messages using mw.message.
 * window.sdh.messages can be used to override these messages (for e.g translations).
 */
window.sdh.initMessages = function () {
	var userLang = ( mw.config.get( 'wgUserLanguage' ) ||
		mw.config.get( 'wgContentLanguage' ) ||
		'en' ).replace( /-.*/, '' );

	/* These messages are used on all wikis and so need translation. */
	var messages = {
		/** Uncomment the following to change messages used in settings dialog */
		/*
		"libSettings-settings-title": "Settings",
		"libSettings-save-label": "Save settings",
		"libSettings-cancel-label": "Cancel",
		"libSettings-showDefaults-label": "Show defaults",
		"libSettings-showCurrentSettings-label": "Show current settings",
		"libSettings-save-success-message": "Settings for $1 successfully saved.",
		"libSettings-save-fail-message": "Could not save settings for $1.",
		*/
		/* Settings messages */
		'sdh-settingsDialog-title': 'Settings for Shortdesc helper',
		'sdh-header-general': 'General',
		'sdh-header-appearance': 'Appearance',
		'sdh-AddToRedirect-label': 'Allow additions of short descriptions to redirects',
		'sdh-AddToRedirect-help': 'When checked, redirects will have an "add" button to add a short description. (default off)',
		'sdh-InputWidth-label': 'Width of editing input in characters (default 40)',
		'sdh-FontSize-label': 'Font size, as a percentage (default 100%)',
		/* Initial view messages */
		'sdh-missing-description': 'Missing <a href="/wiki/Wikipedia:Short description">$1 description</a>',
		'sdh-article-label': 'article',
		'sdh-redirect-label': 'redirect',
		/* Initial view buttons */
		'sdh-add-label': 'Add',
		'sdh-add-title': 'Add short description',
		'sdh-edit-label': 'Edit',
		'sdh-edit-title': 'Edit short description',
		/* Editing messages */
		'sdh-description-placeholder': 'Short description',
		'sdh-summary-placeholder': 'Custom edit summary',
		'sdh-save-label': 'Save',
		'sdh-save-title': 'Save description',
		'sdh-cancel-label': 'Cancel',
		'sdh-cancel-title': 'Cancel editing',
		'sdh-summary-label': 'Summary',
		'sdh-summary-title': 'Show edit summary box',
		'sdh-settings-title': 'Settings',
		/* Wikidata summary messages */
		'sdh-wd-summary': '([[w:en:Wikipedia:Shortdesc helper|Shortdesc helper]])',
		'sdh-wd-edit-failed': 'Saving the edit to Wikidata failed.',
		'sdh-wd-edit-failed-prefix': '\n\nThe info given by Wikidata is that:\n\n',
		/* Error / CAPTCHA / network messages (all wikis) */
		'sdh-error-permission': 'You do not appear to have permission to complete this edit.',
		'sdh-error-blocked': 'Your account or IP is blocked from editing.',
		'sdh-error-protected': 'This page or item is protected, so the description could not be saved.',
		'sdh-error-abusefilter': 'The edit was blocked by an abuse filter.',
		'sdh-error-ratelimited': 'You are editing too quickly. Please wait a moment and try again.',
		'sdh-error-temporary': 'The service is temporarily unavailable (read-only, lag, or timeout). Please try again.',
		'sdh-error-badtoken': 'Your edit token expired. Please try saving again.',
		'sdh-error-captcha': 'Almost done — click Save again.',
		'sdh-error-captcha-fail': 'Security check failed. Click Save to try again.',
		'sdh-captcha-status-checking': 'Completing security check…',
		'sdh-captcha-status-click-save': 'Almost done — click Save again.',
		'sdh-captcha-status-solve': 'Complete the check below, then click Save.',
		'sdh-error-network': 'A network error occurred while saving. Please check your connection and try again.',
		'sdh-error-failed-save': 'Wikidata could not save the description.',
		'sdh-error-invalid-entity': 'This page has no valid Wikidata item ID, so the description cannot be saved.',
		'sdh-error-unknown-detail': '\n\nDetails: $1',
		'sdh-partial-local-ok-wd-fail': 'The local short description was saved, but updating Wikidata failed: $1',
		'sdh-partial-wd-ok-local-fail': 'Wikidata was updated, but saving the local short description failed: $1',
		'sdh-permission-cannot-edit-hint': 'Your account may not be able to save description edits via the API on this project.',
		'sdh-save-success': 'Description saved.',
		/* Used on non-enwiki too */
		'sdh-edit-failed': 'Saving the addition of or edit to the short description failed.',
		'sdh-edit-failed-no-template': 'Edit failed, as no short description template was found in the page wikitext. This is probably due to an edit conflict.'
	};

	/**
	 * Bengali UI strings (bnwiki and bn user language).
	 */
	var bnMessages = {
		'sdh-settingsDialog-title': 'সংক্ষিপ্ত বিবরণ সহায়কের সেটিংস',
		'sdh-header-general': 'সাধারণ',
		'sdh-header-appearance': 'চেহারা',
		'sdh-AddToRedirect-label': 'পুনর্নির্দেশে সংক্ষিপ্ত বিবরণ যোগের অনুমতি দিন',
		'sdh-AddToRedirect-help': 'চেক করা থাকলে পুনর্নির্দেশে বিবরণ যোগের বোতাম দেখা যাবে। (ডিফল্ট বন্ধ)',
		'sdh-InputWidth-label': 'সম্পাদনা ইনপুটের প্রস্থ (অক্ষর; ডিফল্ট ৪০)',
		'sdh-FontSize-label': 'ফন্টের আকার, শতাংশে (ডিফল্ট ১০০%)',
		'sdh-missing-description': '<a href="/wiki/Wikipedia:Short description">$1 বিবরণ</a> পাওয়া যায়নি',
		'sdh-article-label': 'নিবন্ধের',
		'sdh-redirect-label': 'পুনর্নির্দেশের',
		'sdh-add-label': 'যোগ',
		'sdh-add-title': 'সংক্ষিপ্ত বিবরণ যোগ করুন',
		'sdh-edit-label': 'সম্পাদনা',
		'sdh-edit-title': 'সংক্ষিপ্ত বিবরণ সম্পাদনা করুন',
		'sdh-description-placeholder': 'সংক্ষিপ্ত বিবরণ',
		'sdh-summary-placeholder': 'কাস্টম সম্পাদনা সারাংশ',
		'sdh-save-label': 'সংরক্ষণ',
		'sdh-save-title': 'বিবরণ সংরক্ষণ করুন',
		'sdh-cancel-label': 'বাতিল',
		'sdh-cancel-title': 'সম্পাদনা বাতিল',
		'sdh-summary-label': 'সারাংশ',
		'sdh-summary-title': 'সম্পাদনা সারাংশ দেখান',
		'sdh-settings-title': 'সেটিংস',
		'sdh-wd-summary': '([[w:en:Wikipedia:Shortdesc helper|Shortdesc helper]])',
		'sdh-wd-edit-failed': 'উইকিউপাত্তে বিবরণ সংরক্ষণ করা যায়নি।',
		'sdh-wd-edit-failed-prefix': '\n\nউইকিউপাত্ত থেকে প্রাপ্ত তথ্য:\n\n',
		'sdh-error-permission': 'এই সম্পাদনা সম্পন্ন করার অনুমতি আপনার নেই বলে মনে হচ্ছে।',
		'sdh-error-blocked': 'আপনার অ্যাকাউন্ট বা আইপি সম্পাদনা থেকে অবরুদ্ধ।',
		'sdh-error-protected': 'এই পাতা বা আইটেম সুরক্ষিত, তাই বিবরণ সংরক্ষণ করা যায়নি।',
		'sdh-error-abusefilter': 'একটি অপব্যবহার ফিল্টার এই সম্পাদনা আটকে দিয়েছে।',
		'sdh-error-ratelimited': 'আপনি খুব দ্রুত সম্পাদনা করছেন। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।',
		'sdh-error-temporary': 'সেবা সাময়িকভাবে অনুপলব্ধ (রিড-অনলি, ল্যাগ বা সময়োত্তীর্ণ)। আবার চেষ্টা করুন।',
		'sdh-error-badtoken': 'আপনার সম্পাদনা টোকেনের মেয়াদ শেষ। আবার সংরক্ষণ করুন।',
		'sdh-error-captcha': 'প্রায় হয়ে গেছে — আবার সংরক্ষণে ক্লিক করুন।',
		'sdh-error-captcha-fail': 'নিরাপত্তা যাচাই ব্যর্থ। আবার সংরক্ষণে ক্লিক করুন।',
		'sdh-captcha-status-checking': 'নিরাপত্তা যাচাই শেষ করা হচ্ছে…',
		'sdh-captcha-status-click-save': 'প্রায় হয়ে গেছে — আবার সংরক্ষণে ক্লিক করুন।',
		'sdh-captcha-status-solve': 'নিচের যাচাই শেষ করে সংরক্ষণে ক্লিক করুন।',
		'sdh-error-network': 'সংরক্ষণের সময় নেটওয়ার্ক ত্রুটি হয়েছে। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
		'sdh-error-failed-save': 'উইকিউপাত্তে বিবরণ সংরক্ষণ করা যায়নি।',
		'sdh-error-invalid-entity': 'এই পাতার কোনো বৈধ উইকিউপাত্ত আইটেম আইডি নেই, তাই বিবরণ সংরক্ষণ করা যায়নি।',
		'sdh-error-unknown-detail': '\n\nবিস্তারিত: $1',
		'sdh-partial-local-ok-wd-fail': 'স্থানীয় সংক্ষিপ্ত বিবরণ সংরক্ষিত হয়েছে, কিন্তু উইকিউপাত্ত হালনাগাদ ব্যর্থ: $1',
		'sdh-partial-wd-ok-local-fail': 'উইকিউপাত্ত হালনাগাদ হয়েছে, কিন্তু স্থানীয় বিবরণ সংরক্ষণ ব্যর্থ: $1',
		'sdh-permission-cannot-edit-hint': 'এই উইকিতে এপিআই দিয়ে বিবরণ সংরক্ষণের অনুমতি আপনার নাও থাকতে পারে।',
		'sdh-save-success': 'বিবরণ সংরক্ষিত হয়েছে।',
		'sdh-edit-failed': 'সংক্ষিপ্ত বিবরণ যোগ বা সম্পাদনা সংরক্ষণ ব্যর্থ হয়েছে।',
		'sdh-edit-failed-no-template': 'সম্পাদনা ব্যর্থ—পাতার উইকিপাঠ্যে কোনো সংক্ষিপ্ত বিবরণ টেমপ্লেট পাওয়া যায়নি। সম্ভবত সম্পাদনা দ্বন্দ্ব।'
	};

	/**
	 * These messages don't need translation as they are only used on enwiki
	 * because enwiki has the {{SHORTDESC:}} magic word.
	 */
	var enwikiMessages = {
		/* Settings messages */
		'sdh-MarkAsMinor-label': 'Mark edits as minor',
		'sdh-header-Wikidata': 'Wikidata',
		'sdh-SaveWikidata-label': 'Save changes to Wikidata',
		'sdh-SaveWikidata-help': 'Whether to update the Wikidata description when using the script.',
		'sdh-SaveWikidata-add-label': 'Only when no Wikidata description exists (default)',
		'sdh-SaveWikidata-all-label': 'On all edits',
		'sdh-SaveWikidata-never-label': 'Never',
		'sdh-ShowWikidataOption-label': 'Show the Wikidata description',
		'sdh-ShowWikidataOption-always-label': 'Always',
		'sdh-ShowWikidataOption-nolocal-label': 'Only when no local description exists (default)',
		'sdh-ShowWikidataOption-never-label': 'Never',
		'sdh-ExportButton-label': 'Add a button, "export", to update the Wikidata description to match the local description.',
		/* Initial view messages */
		'sdh-wikidata-link-label': 'Wikidata',
		'sdh-no-description': 'This page intentionally has no description.',
		/* Initial view buttons */
		'sdh-infoClicky-label': '?',
		'sdh-infoClicky-title': 'Click for info',
		'sdh-override-label': 'Override',
		'sdh-override-title': 'Override current short description',
		'sdh-import-label': 'Import',
		'sdh-import-title': 'Import description from Wikidata',
		'sdh-editimport-label': 'Edit and import',
		'sdh-editimport-title': 'Edit and import description from Wikidata',
		'sdh-export-label': 'Export',
		'sdh-export-title': 'Export local short description to Wikidata',
		/* Popup text */
		'sdh-no-description-popup': 'This description is intentionally empty. See <a href = "/wiki/Wikipedia:Short_description#SDNONE">our policy page on (none) short descriptions</a> for more info.',
		'sdh-override-popup': 'While this description can be overridden with another local short description, it cannot be directly edited. This is most likely because it is automatically generated by the article\'s infobox or some other template. See <a href = "/wiki/Wikipedia:WikiProject_Short_descriptions#Auto-generated_and_bot-generated_descriptions"> our policy on auto-generated and bot-generated descriptions</a> for more info.',
		'sdh-disambig-popup': 'This short description should not be edited because it is automatically generated by the disambiguation template and does not need to be changed.',
		'sdh-useless-popup': 'Importing of this description has been disabled as it is too generic to be useful.',
		/* Summary messages */
		'sdh-summary-changing': 'Changing [[Wikipedia:Short description|short description]] from $1 to $2',
		'sdh-summary-adding-custom': 'Adding [[Wikipedia:Short description|short description]]: $2, overriding automatically generated description',
		'sdh-summary-importing-wikidata': 'Importing Wikidata [[Wikipedia:Short description|short description]]: $2',
		'sdh-summary-adding-local': 'Adding local [[Wikipedia:Short description|short description]]: $2, overriding Wikidata description $1',
		'sdh-summary-adding': 'Adding [[Wikipedia:Short description|short description]]: $2',
		/* Summary none messages */
		'sdh-summary-changing-none': 'Changing [[Wikipedia:Short description|short description]] from $1 to one that is [[WP:SDNONE|intentionally blank]]',
		'sdh-summary-adding-custom-none': 'Adding [[WP:SDNONE|intentionally blank]] description, instead of automatically generated description',
		'sdh-summary-adding-local-none': 'Adding [[WP:SDNONE|intentionally blank]] description, overriding Wikidata description $1',
		'sdh-summary-adding-none': 'Adding [[WP:SDNONE|intentionally blank]] description',
		/* Failure message */
		'sdh-edit-failed': 'Saving the addition of or edit to the short description failed.',
		'sdh-edit-failed-no-template': 'Edit failed, as no short description template was found in the page wikitext. This is probably due to an edit conflict.'
	};

	/**
	 * Setting window.sdh.messages last means it overrides previous messages
	 * Thus allowing translations to override previous messages.
	 */
	mw.messages.set( messages );
	mw.messages.set( enwikiMessages );
	if ( userLang === 'bn' ) {
		mw.messages.set( bnMessages );
	}
	mw.messages.set( window.sdh.messages || {} );
};

window.sdh.main = function () {
	/**
	 * What section the short description is in, to be determined later
	 * by searching the DOM. Used so that if the short description is in the lead
	 * only the wikitext of section 0 needs to be downloaded.
	 *
	 * @type {number}
	 */
	var section;

	// Consts
	/**
	 * Selector to find the short description in the DOM.
	 *
	 * @type {string}
	 */
	var SDELEMENT = '.shortdescription';

	/**
	 * Selector to find disambiguation template.
	 *
	 * @type {string}
	 */
	var DISAMBIGELEMENT = '#disambigbox';

	/**
	 * Search pattern for finding short description in wikitext.
	 * Group 1 in the regex is the short description.
	 *
	 * @type {RegExp}
	 */
	// Also allow Short_description (underscore) — see PR #21 / enwiki talk
	var PATTERN = /\{\{\s*[Ss]hort[ _]description\s*\|(.*?)\}\}/;

	/**
	 * List of Wikidata descriptions that are not useful enough to be directly imported.
	 *
	 * @type {Array}
	 */
	var USELESS_DESCRIPTIONS = [
		'Wikimedia project page'
	];

	/**
	 * Pattern for date spans, to replace hyphen with en dash.
	 *
	 * @type {RegExp}
	 */
	var DATEPATTERN = /(\d\d+)-(\d\d+)/;

	/**
	 * Replace for date spans.
	 *
	 * @type {string}
	 */
	var DATEREPLACEMENT = '$1–$2';

	// Config variables
	var title = mw.config.get( 'wgPageName' );
	var namespace = mw.config.get( 'wgNamespaceNumber' );
	var wgQid = mw.config.get( 'wgWikibaseItemId' );
	var language = mw.config.get( 'wgContentLanguage' );
	var canEdit = mw.config.get( 'wgIsProbablyEditable' );
	var isRedirect = mw.config.get( 'wgIsRedirect' );
	var DBName = mw.config.get( 'wgDBname' );

	/**
	 * True when wgWikibaseItemId looks like a real Q-id (avoids "Invalid entity ID").
	 *
	 * @param {*} id
	 * @return {boolean}
	 */
	var isValidEntityId = function ( id ) {
		return typeof id === 'string' && /^Q[1-9]\d*$/.test( id );
	};

	/**
	 * onlyEditWikidata is a site-wide flag.
	 * If it is true, then the only descriptions for the wiki are assumed to be on Wikidata.
	 * If it is false, then that means descriptions can also be added through {{SHORTDESC:}}
	 * (currently, this is only the case on enwiki).
	 * This flag modifies the behaviour of various methods to display the appropriate buttons and
	 * settings, and make the description saved to the right place.
	 *
	 * @type {boolean}
	 */
	var onlyEditWikidata = ( DBName !== 'enwiki' );

	/**
	 * Check if the user can edit the page,
	 * and disallow editing of templates and categories to prevent accidental addition.
	 *
	 * @type {boolean}
	 */
	var allowEditing = (
		(
			canEdit &&
			[ 10, 14, 710, 828, 2300, 2302 ].indexOf( namespace ) === -1
		)
	);

	// Define user agent when accessing the API
	var APIoptions = {
		ajax: {
			timeout: 30000,
			headers: {
				'Api-User-Agent': 'Short description editor/viewer gadget (w:en:Wikipedia:Shortdesc helper)'
			}
		}
	};

	var API = new mw.Api( APIoptions );

	var wikidataAPI = new mw.ForeignApi( 'https://www.wikidata.org/w/api.php', APIoptions );

	/**
	 * Get the wikitext of the page.
	 *
	 * @return {Promise}
	 */
	var getText = function () {
		return API.get( {
			action: 'query',
			prop: 'revisions',
			titles: title,
			rvprop: 'content',
			rvsection: section,
			rvslots: 'main',
			formatversion: 2
		} );
	};

	/**
	 * Download wikitext. Whether to download the whole wikitext,
	 * or only the lead section wikitext is determined.
	 *
	 * @type {Promise}
	 */
	var callPromiseText = ( function () {
		var $elements;
		var $output;
		var $heading;
		var $parents;
		var $chunk;
		if ( onlyEditWikidata ) {
			return;
		}

		/**
		 * Find whether the short description is in the first section (issue #23):
		 * support legacy h2, Vector .mw-heading, and Parsoid <section> wrappers.
		 */
		// eslint-disable-next-line no-jquery/no-global-selector
		$output = $( '.mw-parser-output' ).first();
		$heading = $output.find( 'h2, .mw-heading' ).first();
		if ( !$heading.length ) {
			$elements = $();
		} else {
			$parents = $heading.parentsUntil( $output );
			// Farthest ancestor under .mw-parser-output (e.g. section / .mw-heading)
			$chunk = $parents.length ? $parents.last() : $heading;
			$elements = $chunk.prevAll();
		}
		/**
		 * Need to check sibling elements with filter and their children
		 * with find to find short description. If length > 0 then found
		 * short description before the first heading, so get wikitext of section 0.
		 */
		if ( $elements.filter( SDELEMENT ).add( $elements.find( SDELEMENT ) ).length > 0 ) {
			section = 0;
		}

		// Get the wikitext
		return getText();
	}() );

	/**
	 * Get the local short description
	 *
	 * @type {Promise}
	 */
	var callPromiseDescription = API.get( {
		action: 'query',
		titles: title,
		prop: 'description',
		formatversion: 2
	} );

	/**
	 * Load settings using libSettings if it exists
	 * Otherwise gracefully fallback to defaults.
	 */
	var usinglibSettings = !!mw.libs.libSettings;
	var ls, optionsConfig, settings, options;

	if ( usinglibSettings ) {
		ls = mw.libs.libSettings;

		optionsConfig = new ls.OptionsConfig( [
			new ls.Page( {
				title: mw.msg( 'sdh-header-general' ),
				preferences: [
					new ls.CheckboxOption( {
						name: 'MarkAsMinor',
						label: mw.msg( 'sdh-MarkAsMinor-label' ),
						defaultValue: false,
						hide: onlyEditWikidata
					} ),
					new ls.CheckboxOption( {
						name: 'AddToRedirect',
						label: mw.msg( 'sdh-AddToRedirect-label' ),
						help: mw.msg( 'sdh-AddToRedirect-help' ),
						defaultValue: false
					} ),
					new ls.CheckboxOption( {
						name: 'ExportButton',
						label: mw.msg( 'sdh-ExportButton-label' ),
						defaultValue: false,
						hide: onlyEditWikidata
					} ),
					new ls.DropdownOption( {
						name: 'ShowWikidata',
						label: mw.msg( 'sdh-ShowWikidataOption-label' ),
						defaultValue: 'nolocal',
						values: [
							{ data: 'always', label: mw.msg( 'sdh-ShowWikidataOption-always-label' ) },
							{ data: 'nolocal', label: mw.msg( 'sdh-ShowWikidataOption-nolocal-label' ) },
							{ data: 'never', label: mw.msg( 'sdh-ShowWikidataOption-never-label' ) }
						],
						hide: onlyEditWikidata
					} ),
					// Option for all disabled due to issues with people not using it properly
					new ls.DropdownOption( {
						name: 'SaveWikidata',
						label: mw.msg( 'sdh-SaveWikidata-label' ),
						help: mw.msg( 'sdh-SaveWikidata-help' ),
						defaultValue: 'add',
						values: [
							{ data: 'add', label: mw.msg( 'sdh-SaveWikidata-add-label' ) },
							// { data: 'all', label: mw.msg( 'sdh-SaveWikidata-all-label' ) },
							{ data: 'never', label: mw.msg( 'sdh-SaveWikidata-never-label' ) }
						],
						hide: onlyEditWikidata
					} )
				]
			} ),
			new ls.Page( {
				title: mw.msg( 'sdh-header-appearance' ),
				preferences: [
					new ls.NumberOption( {
						name: 'InputWidth',
						label: mw.msg( 'sdh-InputWidth-label' ),
						defaultValue: 40,
						UIconfig: {
							min: 10,
							max: 999
						}
					} ),
					new ls.NumberOption( {
						name: 'FontSize',
						label: mw.msg( 'sdh-FontSize-label' ),
						defaultValue: 100,
						UIconfig: {
							min: 10,
							max: 500
						}
					} )
				]
			} )
		] );

		settings = new mw.libs.libSettings.Settings( {
			title: mw.msg( 'sdh-settingsDialog-title' ),
			scriptName: 'Shortdesc-helper',
			helpInline: true,
			size: 'large',
			height: 350,
			optionsConfig: optionsConfig
		} );

		options = settings.get();
	} else {
		// Use defaults
		options = {
			MarkAsMinor: false,
			AddToRedirect: false,
			InputWidth: 40,
			FontSize: 100,
			ExportButton: false,
			SaveWikidata: 'add',
			ShowWikidata: 'nolocal'
		};
	}

	/**
	 * Get the Wikidata short description
	 *
	 * @type {Promise}
	 */
	var callPromiseWDDescription = (
		options.ShowWikidata === 'never' || !isValidEntityId( wgQid )
	) ? null : wikidataAPI.get( {
			action: 'wbgetentities',
			ids: wgQid,
			props: 'descriptions',
			formatversion: 2,
			languages: language
		} );

	// Dynamic CSS based on options
	mw.util.addCSS(
		'#sdh { font-size:' + options.FontSize + '%}' +
		'#sdh-descriptionbox { width:' + ( options.InputWidth + 3 ) + 'ch };' // Do +3 since width includes char counter
	);

	/* Main code to be run once both the local and Wikidata short description is gotten */
	var onResponses = function ( response, responseWD ) {
		/**
		 * These two variables are UI elements that need to be closed and reopened,
		 * and so need to be accessed outside the scope of the functions
		 * that define them.
		 */

		/**
		 * Used in InfoClickyPopup
		 *
		 * @type {OO.ui.PopupWidget}
		 */
		var infoPopup;

		/**
		 * Used in textInput
		 *
		 * @type {OO.ui.ActionFieldLayout}
		 */
		var actionField;

		/**
		 * Opens the description edit form. Assigned when textInput is defined.
		 *
		 * @type {Function}
		 */
		var textInput;

		/**
		 * Used in textInput
		 *
		 * @type {OO.ui.TextInputWidget}
		 */
		var descriptionInput;

		/**
		 * Used in textInput
		 *
		 * @type {OO.ui.TextInputWidget}
		 */
		var summaryInput;

		/**
		 * OOUI buttons in the edit form (save/cancel/summary/settings).
		 *
		 * @type {Array<OO.ui.ButtonWidget>}
		 */
		var editFormButtons = [];

		/**
		 * ConfirmEdit CaptchaWidget instance for the current edit form, if any.
		 *
		 * @type {Object|null}
		 */
		var captchaWidget = null;

		/**
		 * DOM node that hosts the CAPTCHA widget.
		 *
		 * @type {HTMLElement|null}
		 */
		var captchaContainerEl = null;

		/**
		 * Whether the current CaptchaWidget token was already consumed.
		 *
		 * @type {boolean}
		 */
		var captchaTokenUsed = false;

		/**
		 * True only after a Wikidata response armed the captcha widget with a
		 * Wikidata sitekey — prevents sending a local-wiki hCaptcha token to WD.
		 *
		 * @type {boolean}
		 */
		var wikidataCaptchaArmed = false;

		/**
		 * Prevents infinite auto-retry loops for invisible hCaptcha.
		 *
		 * @type {boolean}
		 */
		var captchaAutoRetryUsed = false;

		/**
		 * Tracks whether the edit form is currently locked (pending save).
		 * Makes lock/unlock idempotent.
		 *
		 * @type {boolean}
		 */
		var editFormLocked = false;

		/**
		 * These three variables are defined by the button being clicked
		 */

		/**
		 * The message to be used for the summary
		 *
		 * @type {string}
		 */
		var summaryMsg;

		/**
		 * Is the action a change to an existing local description
		 * or an addition, importation etc.
		 *
		 * @type {boolean}
		 */
		var change;

		/**
		 * True when there is no description anywhere, and so
		 * description should be added to Wikidata when options.SaveWikidata is 'add'.
		 *
		 * @type {boolean}
		 */
		var addWikidata;

		/**
		 * Whether there should be text initially in the input box.
		 *
		 * @type {boolean}
		 */
		var emptyPreload = false;

		/**
		 * Various HTML elements
		 */
		var $sdh = $( '<div>' ).prop( 'id', 'sdh' );
		var $description = $( '<div>' ).addClass( 'sdh-showdescrip' );
		var $clickies = $( '<span>' ).addClass( 'sdh-clickies' );

		// $.when + mw.Api may pass [data, textStatus, jqXHR] or a bare data object
		var descriptionResult = Array.isArray( response ) ? response[ 0 ] : response;
		var wikidataResult = responseWD ?
			( Array.isArray( responseWD ) ? responseWD[ 0 ] : responseWD ) :
			null;
		var pages = descriptionResult.query.pages[ 0 ];

		/**
		 * Is the description from Wikidata (non local) or the {{SHORTDESC:}} magic word?
		 *
		 * @type {boolean}
		 */
		var isLocal = ( pages.descriptionsource === 'local' );

		/**
		 * The Wikidata entity (if fetched) and its descriptions.
		 */
		var wikidataEntity = (
			wikidataResult &&
			wikidataResult.entities &&
			wikidataResult.entities[ wgQid ]
		) || null;
		var wikidataDescriptions = ( wikidataEntity && wikidataEntity.descriptions ) || {};

		/**
		 * The Wikidata description, if it exists for this content language.
		 */
		var wikidataDescription = (
			wikidataDescriptions[ language ] &&
			wikidataDescriptions[ language ].value
		) || '';

		/**
		 * The page short description.
		 *
		 * @type {string}
		 */
		var pageDescription = String(
			( isLocal ? pages.description : wikidataDescription ) || ''
		).trim();

		/**
		 * Whether this is a disambiguation/set index page or not, determined by searching the DOM.
		 * If it is, then the option to override the short description will be disabled.
		 *
		 * @type {boolean}
		 */
		var disambigPage = $( DISAMBIGELEMENT ).length > 0;

		/**
		 * Whether a Wikidata description is too generic to be useful.
		 *
		 * @type {boolean}
		 */
		var uselessDescription = !isLocal && USELESS_DESCRIPTIONS.indexOf( pageDescription ) !== -1;

		/**
		 * Whether to append the Wikidata description
		 *
		 * @type {boolean}
		 */
		var appendWDDescription = options.ShowWikidata === 'always' && isLocal && wikidataDescription;

		/**
		 * Creates "clickies", simple link buttons.
		 * Things are made nice per https://stackoverflow.com/a/10510353
		 * Links are wrapped in spans to allow separators to be added using css
		 * without becoming part of the link.
		 *
		 * @param {string} msgName
		 * @param {Function} func
		 * @return {Object}
		 */
		var Clicky = function ( msgName, func ) {
			return $( '<span>' )
				.addClass( 'sdh-clicky' )
				.append( $( '<a>' )
					.attr( {
						title: mw.msg( msgName + '-title' ),
						role: 'button',
						tabindex: '0'
					} )
					.text( mw.msg( msgName + '-label' ) )
					.on( 'click', func )
					.on( 'keydown', function ( e ) {
						if ( [ 13, 32 ].indexOf( e.which ) !== -1 ) { // Space and enter
							e.preventDefault();
							return func();
						}
					} )
				);
		};

		/**
		 * Create a Clicky that opens a OOui PopupWidget.
		 *
		 * @param {string} text
		 * @return {Clicky}
		 */
		var InfoClickyPopup = function ( text ) {
			var self = this;
			self.text = text;

			self.infoClicky = new Clicky(
				'sdh-infoClicky',
				function () {
					if ( !infoPopup ) {
						mw.loader.using( [ 'oojs-ui-core', 'oojs-ui-widgets' ] ).then( function () {
							infoPopup = new OO.ui.PopupWidget( {
								$content: $( '<span>' ).append( self.text ),
								$autoCloseIgnore: self.infoClicky,
								padded: true,
								autoClose: true,
								width: 300,
								position: 'after'
							} );
							$clickies.append( infoPopup.$element );
							infoPopup.toggle( true );
						} );
					} else {
						infoPopup.toggle( false );
					}
				}
			);

			return self.infoClicky;
		};

		/**
		 * Creates OOui buttons, which are used for save and cancel.
		 *
		 * @param {string} msgName
		 * @param {Function} func
		 * @param {Array<string>} flags
		 * @param {string} icon
		 * @return {OO.ui.ButtonWidget}
		 */
		var OOuiClicky = function ( msgName, func, flags, icon ) {
			return new OO.ui.ButtonWidget( {
				label: mw.msg( msgName + '-label' ),
				icon: icon,
				title: mw.msg( msgName + '-title' ),
				flags: flags,
				classes: [ 'sdh-ooui-clicky' ]
			} ).on( 'click', func );
		};

		/**
		 * Function to check if the short description is in the wikitext.
		 * If it is, return the wikitext and short description as defined in the text
		 *
		 * @param {Object} wikitextResult
		 * @return {Array}
		 */
		var shortdescInText = function ( wikitextResult ) {
			var wikitext = wikitextResult.query.pages[ 0 ].revisions[ 0 ].slots.main.content;
			var match = wikitext && wikitext.match( PATTERN );
			if ( match ) {
				return [ wikitext, match[ 1 ] ];
			} else {
				return [ wikitext, false ];
			}
		};

		/**
		 * Log unrecognized / unexpected API warnings (e.g. parameter "_").
		 *
		 * @param {Object|null} response
		 */
		var logApiWarnings = function ( apiResponse ) {
			if ( apiResponse && apiResponse.warnings ) {
				mw.log.warn( 'Shortdesc helper: API warnings', apiResponse.warnings );
			}
		};

		/**
		 * Re-enable the edit form after a failed save so the description is preserved.
		 * Idempotent — safe to call multiple times.
		 */
		var unlockEditForm = function () {
			if ( !editFormLocked ) {
				editFormButtons.forEach( function ( item ) {
					item.setDisabled( false );
				} );
				return;
			}
			editFormLocked = false;
			if ( descriptionInput ) {
				descriptionInput.setDisabled( false );
			}
			if ( summaryInput ) {
				summaryInput.setDisabled( false );
			}
			editFormButtons.forEach( function ( item ) {
				item.setDisabled( false );
			} );
		};

		/**
		 * Remove processing animation after a failed import/export.
		 */
		var clearProcessing = function () {
			$description.children( '.sdh-processing' ).remove();
		};

		/**
		 * Disable the edit form while a save is in progress (no OOUI pending spinner —
		 * that loader sits oddly on the input and is not useful here).
		 */
		var lockEditForm = function () {
			if ( editFormLocked ) {
				return;
			}
			editFormLocked = true;
			if ( descriptionInput ) {
				descriptionInput.setDisabled( true );
			}
			if ( summaryInput ) {
				summaryInput.setDisabled( true );
			}
			editFormButtons.forEach( function ( item ) {
				item.setDisabled( true );
			} );
		};

		/**
		 * Normalize mw.Api rejection payloads. ForeignApi sometimes passes the full
		 * response ({ error: {...} }), sometimes the error object itself.
		 *
		 * @param {Object|null} result
		 * @return {Object|null}
		 */
		var getErrorObject = function ( result ) {
			if ( !result || typeof result !== 'object' ) {
				return null;
			}
			if ( result.error && typeof result.error === 'object' ) {
				return result.error;
			}
			if ( result.code || result.captcha || result.messages ) {
				return result;
			}
			return null;
		};

		/**
		 * Whether API error messages include a CAPTCHA failure (e.g. captcha-edit-fail
		 * nested under failed-save).
		 *
		 * @param {Object|null} errorObj
		 * @return {boolean}
		 */
		var errorMessagesIncludeCaptcha = function ( errorObj ) {
			var messages = errorObj && errorObj.messages;
			var i;
			if ( !messages || !messages.length ) {
				return false;
			}
			for ( i = 0; i < messages.length; i++ ) {
				if ( messages[ i ] && (
					messages[ i ].name === 'captcha-edit-fail' ||
					messages[ i ].name === 'captcha-createaccount-fail'
				) ) {
					return true;
				}
			}
			return false;
		};

		/**
		 * Map API failure codes / captcha errors to user-facing messages.
		 *
		 * @param {string|null} code
		 * @param {Object|null} result
		 * @param {string} fallbackMsg
		 * @return {string}
		 */
		var formatApiErrorMessage = function ( code, result, fallbackMsg ) {
			var errorObj = getErrorObject( result );
			var info = errorObj && errorObj.info;
			var captchaError = ( errorObj && errorObj.captcha && errorObj.captcha.error ) ||
				( result && result.captcha && result.captcha.error );
			var mapped;
			var detail;

			code = code || ( errorObj && errorObj.code ) || captchaError || '';

			// Prefer CAPTCHA wording when failed-save is really a captcha block
			if ( code === 'failed-save' && (
				( errorObj && errorObj.captcha ) ||
				errorMessagesIncludeCaptcha( errorObj )
			) ) {
				code = ( errorObj.captcha && errorObj.captcha.error ) || 'captcha-edit-fail';
			}

			switch ( code ) {
				case 'permissiondenied':
				case 'writeapidenied':
				case 'protectednamespace':
				case 'readapidenied':
					mapped = 'sdh-error-permission';
					break;
				case 'blocked':
				case 'autoblocked':
				case 'blockedfrommail':
					mapped = 'sdh-error-blocked';
					break;
				case 'protectedpage':
				case 'cascadeprotected':
					mapped = 'sdh-error-protected';
					break;
				case 'abusefilter-disallowed':
				case 'abusefilter-warning':
					mapped = 'sdh-error-abusefilter';
					break;
				case 'ratelimited':
					mapped = 'sdh-error-ratelimited';
					break;
				case 'badcaptcha':
					mapped = 'sdh-error-captcha-fail';
					break;
				case 'maxlag':
				case 'readonly':
				case 'offline':
					mapped = 'sdh-error-temporary';
					break;
				case 'http':
				case 'timeout':
				case 'ok-but-empty':
					mapped = 'sdh-error-network';
					break;
				case 'badtoken':
				case 'notoken':
					mapped = 'sdh-error-badtoken';
					break;
				case 'missing-token':
				case 'captcha':
				case 'forceshowcaptcha':
					mapped = 'sdh-error-captcha';
					break;
				case 'captcha-edit-fail':
					mapped = 'sdh-error-captcha-fail';
					break;
				case 'failed-save':
					mapped = 'sdh-error-failed-save';
					break;
				case 'invalid-entity-id':
				case 'no-such-entity':
				case 'invalid-entity-id-format':
					mapped = 'sdh-error-invalid-entity';
					break;
				default:
					mapped = fallbackMsg;
			}

			// Known mapped errors stay in the UI language; only append raw API
			// English detail for truly unknown failures.
			detail = info || '';
			if ( mapped === fallbackMsg ) {
				if ( detail ) {
					return mw.msg( mapped ) + mw.msg( 'sdh-error-unknown-detail', detail );
				}
				if ( code ) {
					return mw.msg( mapped ) + mw.msg( 'sdh-error-unknown-detail', String( code ) );
				}
			}
			return mw.msg( mapped );
		};

		/**
		 * Notify the user that the edit failed and log any debug info.
		 * Always unlocks the edit form so the typed description is kept for retry.
		 *
		 * @param {string} msgName
		 * @param {*} debug
		 * @param {string} [extraMsg]
		 */
		var editFailed = function ( msgName, debug, extraMsg ) {
			var message = mw.msg( msgName ) + ( extraMsg || '' );
			unlockEditForm();
			mw.notify(
				message,
				{
					autoHide: false,
					type: 'error'
				}
			);
			if ( debug ) {
				mw.log.warn( debug );
			}
		};

		/**
		 * Extract captcha payload from an Action API response or rejection result.
		 * Matches Wikidata's real shape:
		 * { error: { code: 'failed-save', captcha: { type: 'hcaptcha', error: 'missing-token', key: '...' }, messages: [...] } }
		 *
		 * @param {Object|null} apiResponse
		 * @return {Object|null}
		 */
		var extractCaptchaData = function ( apiResponse ) {
			var errorObj;
			if ( !apiResponse || typeof apiResponse !== 'object' ) {
				return null;
			}
			if ( apiResponse.edit && apiResponse.edit.captcha ) {
				return apiResponse.edit.captcha;
			}
			if ( apiResponse.captcha ) {
				return apiResponse.captcha;
			}
			errorObj = getErrorObject( apiResponse );
			if ( errorObj && errorObj.captcha ) {
				return errorObj.captcha;
			}
			if ( apiResponse.wbsetdescription && apiResponse.wbsetdescription.captcha ) {
				return apiResponse.wbsetdescription.captcha;
			}
			// failed-save with captcha-edit-fail message but captcha object stripped
			if ( errorObj && errorMessagesIncludeCaptcha( errorObj ) ) {
				return {
					type: 'hcaptcha',
					error: 'missing-token'
				};
			}
			return null;
		};

		/**
		 * @param {string|null} code
		 * @param {Object|null} result
		 * @return {boolean}
		 */
		var isCaptchaFailure = function ( code, result ) {
			var errorObj = getErrorObject( result );
			var captchaData = extractCaptchaData( result );
			if ( captchaData ) {
				return true;
			}
			if ( code === 'missing-token' || code === 'captcha-edit-fail' || code === 'captcha' ) {
				return true;
			}
			if ( errorObj && (
				errorObj.code === 'missing-token' ||
				errorObj.code === 'captcha-edit-fail' ||
				errorMessagesIncludeCaptcha( errorObj )
			) ) {
				return true;
			}
			return false;
		};

		/**
		 * Ensure a CaptchaWidget exists and is updated for the given failure (if any).
		 *
		 * @param {Object|null} captchaData
		 * @return {jQuery.Promise} Resolves to { widget, recommendResubmit }
		 */
		var ensureCaptchaWidget = function ( captchaData ) {
			return mw.loader.using( 'ext.confirmEdit.CaptchaWidget' ).then( function () {
				var CaptchaWidget = mw.libs.confirmEdit.CaptchaWidget;
				var neededType;
				var createOpts;
				var $fallbackHost;

				// Export/import may need a CAPTCHA before the edit form exists
				if ( !captchaContainerEl ) {
					$fallbackHost = $( '<div>' )
						.attr( {
							id: 'sdh-captcha',
							role: 'region',
							'aria-label': mw.msg( 'sdh-error-captcha' )
						} )
						.addClass( 'sdh-captcha-host' );
					$sdh.append( $fallbackHost );
					captchaContainerEl = $fallbackHost[ 0 ];
				}

				neededType = ( captchaData && captchaData.type ) ||
					CaptchaWidget.static.captchaNeededForEdit() ||
					'hcaptcha';
				if ( typeof neededType === 'string' ) {
					neededType = neededType.toLowerCase();
				}

				if ( !captchaWidget ) {
					createOpts = {
						container: captchaContainerEl,
						interfaceName: 'shortdesc-helper',
						showLoadingIndicator: false
					};
					if ( neededType && neededType !== false ) {
						createOpts.type = neededType;
					}
					captchaWidget = new CaptchaWidget( createOpts );
					captchaTokenUsed = false;
				}

				return $.when( captchaWidget.updateForFailure( captchaData || undefined ) )
					.then( function ( recommendResubmit ) {
						var renderPromise = captchaWidget.captchaRendered ?
							$.Deferred().resolve().promise() :
							$.when( captchaWidget.renderCaptcha() );
						return renderPromise.then( function () {
							$( captchaContainerEl ).removeClass( 'sdh-captcha-hidden' );
							return {
								widget: captchaWidget,
								recommendResubmit: !!recommendResubmit
							};
						} );
					} );
			} );
		};

		/**
		 * Prepare captcha fields for the next API submission.
		 *
		 * @return {jQuery.Promise<Object>}
		 */
		var getCaptchaSubmissionFields = function () {
			var CaptchaWidget;
			var needed;

			if ( captchaWidget ) {
				if ( captchaTokenUsed ) {
					return $.when( captchaWidget.updateForFailure() ).then( function () {
						captchaTokenUsed = false;
						return $.when( captchaWidget.getCaptchaDataForSubmission() ).then( function ( data ) {
							captchaTokenUsed = true;
							return data || {};
						} );
					} );
				}
				return $.when( captchaWidget.getCaptchaDataForSubmission() ).then( function ( data ) {
					captchaTokenUsed = true;
					return data || {};
				} );
			}

			return mw.loader.using( 'ext.confirmEdit.CaptchaWidget' ).then( function () {
				CaptchaWidget = mw.libs.confirmEdit.CaptchaWidget;
				needed = CaptchaWidget.static.captchaNeededForEdit();
				if ( !needed ) {
					return {};
				}
				return ensureCaptchaWidget( { type: needed } ).then( function () {
					return $.when( captchaWidget.getCaptchaDataForSubmission() ).then( function ( data ) {
						captchaTokenUsed = true;
						return data || {};
					} );
				} );
			} ).then( null, function () {
				return {};
			} );
		};

		/**
		 * Calm inline status under the edit field (replaces scary CAPTCHA warnings).
		 *
		 * @param {string|null} text Null clears the status.
		 */
		var setCaptchaStatus = function ( text ) {
			var $host;
			var $status;
			if ( !captchaContainerEl ) {
				return;
			}
			$host = $( captchaContainerEl );
			$host.find( '.sdh-captcha-status' ).remove();
			if ( !text ) {
				return;
			}
			$status = $( '<p>' )
				.addClass( 'sdh-captcha-status' )
				.attr( 'role', 'status' )
				.text( text );
			$host.prepend( $status );
			$host.removeClass( 'sdh-captcha-hidden' );
		};

		/**
		 * Close the edit form and show the description strip again.
		 */
		var closeEditForm = function () {
			if ( actionField ) {
				actionField.toggle( false );
			}
			setCaptchaStatus( null );
			if ( captchaContainerEl ) {
				$( captchaContainerEl ).addClass( 'sdh-captcha-hidden' );
			}
			$description.removeClass( 'sdh-showdescrip-hidden' );
		};

		/**
		 * Refresh the visible description after a Wikidata-only save (no page reload).
		 *
		 * @param {string} newDescription
		 */
		var applySavedDescription = function ( newDescription ) {
			var displayText;
			var $descText;
			var editAgain;

			pageDescription = String( newDescription || '' );
			displayText = pageDescription + ( appendWDDescription ?
				( ' (Wikidata: ' + wikidataDescription + ')' ) : '' );

			if ( descriptionInput ) {
				descriptionInput.setValue( pageDescription );
			}

			$descText = $description.children( '.mw-page-description' );
			if ( $descText.length ) {
				$descText.text( displayText );
			} else {
				// Was "missing description" — swap in the real text + Edit
				$description.children().not( '.sdh-clickies' ).remove();
				$description.prepend(
					$( '<span>' )
						.addClass( 'mw-page-description' )
						.text( displayText )
				);
				$clickies.empty();
				if ( allowEditing ) {
					editAgain = new Clicky(
						'sdh-edit',
						function () {
							summaryMsg = 'sdh-summary-changing';
							change = true;
							textInput();
						}
					);
					$clickies.append( editAgain );
				}
				if ( $clickies.children().length && !$description.children( '.sdh-clickies' ).length ) {
					$description.append( $clickies );
				}
			}
		};

		/**
		 * Finish a successful save.
		 *
		 * @param {Object} [opts]
		 * @param {string} [opts.description] Updated description for in-place UI refresh
		 * @param {boolean} [opts.reload] Full reload (needed when local wikitext changed)
		 */
		var onSaveSucceeded = function ( opts ) {
			opts = opts || {};
			clearProcessing();
			unlockEditForm();
			closeEditForm();

			if ( typeof opts.description === 'string' ) {
				applySavedDescription( opts.description );
			}

			mw.notify( mw.msg( 'sdh-save-success' ), {
				type: 'success',
				autoHide: true,
				autoHideSeconds: 'short'
			} );

			// Local {{SHORTDESC}} edits change article HTML — reload. Wikidata-only does not.
			if ( opts.reload ) {
				window.location.reload();
			}
		};

		/**
		 * Wait briefly for invisible hCaptcha to mint a token before resubmitting.
		 * Polls the DOM only — does not call getCaptchaDataForSubmission (avoids
		 * marking the token as used before the real retry).
		 *
		 * @param {number} maxMs
		 * @return {jQuery.Promise}
		 */
		var waitForCaptchaReady = function ( maxMs ) {
			var deferred = $.Deferred();
			var started = Date.now();
			var poll = function () {
				var $host = captchaContainerEl ? $( captchaContainerEl ) : $();
				var hasResponse = $host.find(
					'textarea[name="h-captcha-response"], textarea[name="g-recaptcha-response"]'
				).filter( function () {
					return !!( this.value && this.value.length );
				} ).length > 0;
				if ( hasResponse || ( Date.now() - started ) >= maxMs ) {
					deferred.resolve();
					return;
				}
				setTimeout( poll, 200 );
			};
			// Give the widget a moment to start before the first check
			setTimeout( poll, 400 );
			return deferred.promise();
		};

		/**
		 * Ask the user to click the normal Save button (no second CAPTCHA button).
		 *
		 * @param {string} statusMsg
		 * @return {jQuery.Promise}
		 */
		var askUserToClickSave = function ( statusMsg ) {
			var saveBtn = editFormButtons && editFormButtons[ 0 ];
			unlockEditForm();
			clearProcessing();
			setCaptchaStatus( statusMsg );
			mw.notify( statusMsg, {
				type: 'info',
				autoHide: true,
				autoHideSeconds: 'long'
			} );
			if ( captchaContainerEl && captchaContainerEl.scrollIntoView ) {
				captchaContainerEl.scrollIntoView( { behavior: 'smooth', block: 'nearest' } );
			}
			if ( saveBtn && saveBtn.$element ) {
				try {
					saveBtn.$element.find( 'a, button' ).first().trigger( 'focus' );
				} catch ( e ) { /* ignore */ }
			}
			return $.Deferred().reject( 'captcha-pending' ).promise();
		};

		/**
		 * Handle a captcha challenge: finish silently when possible, else reuse Save.
		 *
		 * @param {Object} captchaData
		 * @param {Function} retryFn Function that returns a promise for retrying the save
		 * @return {jQuery.Promise}
		 */
		var handleCaptchaChallenge = function ( captchaData, retryFn ) {
			var captchaType = (
				( captchaData && captchaData.type ) ||
				( captchaWidget && captchaWidget.config && captchaWidget.config.type ) ||
				'hcaptcha'
			);
			captchaType = String( captchaType ).toLowerCase();
			if ( captchaType === 'image' ) {
				captchaType = 'fancycaptcha';
			}

			// If this challenge came from Wikidata, only then may we submit WD captcha fields
			if ( captchaData && ( captchaData.key || captchaData.error === 'missing-token' ) ) {
				wikidataCaptchaArmed = true;
			}

			// Stay locked — feel like one continuous save, not a failed attempt
			lockEditForm();
			setCaptchaStatus( mw.msg( 'sdh-captcha-status-checking' ) );

			return ensureCaptchaWidget( captchaData ).then( function ( state ) {
				var $host;
				var isInvisible;

				if ( state.recommendResubmit ) {
					return retryFn();
				}

				$host = $( captchaContainerEl );
				isInvisible = captchaType === 'hcaptcha' && (
					$host.find( '[data-size="invisible"]' ).length > 0 ||
					$host.find( '.ext-confirmEdit-hcaptcha-privacy-policy' ).length > 0 ||
					$host.find( 'iframe' ).length === 0
				);

				// Invisible hCaptcha: wait for a token, then finish without another click
				if ( isInvisible && !captchaAutoRetryUsed ) {
					captchaAutoRetryUsed = true;
					return waitForCaptchaReady( 2500 ).then( function () {
						return retryFn();
					} );
				}

				return askUserToClickSave(
					isInvisible ?
						mw.msg( 'sdh-captcha-status-click-save' ) :
						mw.msg( 'sdh-captcha-status-solve' )
				);
			}, function ( err ) {
				mw.log.warn( err );
				return askUserToClickSave( mw.msg( 'sdh-error-captcha' ) );
			} );
		};

		/**
		 * Set the Wikidata description using the API (single attempt with optional captcha fields).
		 *
		 * @param {string} newDescription
		 * @param {string} summary Custom edit summary.
		 * @param {Object} [captchaFields]
		 * @return {jQuery.Promise}
		 */
		var setWikidataDescriptionOnce = function ( newDescription, summary, captchaFields ) {
			var params;

			if ( !isValidEntityId( wgQid ) ) {
				return $.Deferred().reject(
					'invalid-entity-id',
					{ error: { code: 'invalid-entity-id', info: 'Invalid entity ID.' } }
				).promise();
			}

			params = $.extend( {
				action: 'wbsetdescription',
				id: wgQid,
				language: language,
				summary: ( summary || '' ) + mw.message( 'sdh-wd-summary', language ).plain(),
				value: newDescription
			}, captchaFields || {} );

			return mw.loader.using( 'mediawiki.ForeignApi' ).then( function () {
				return wikidataAPI.postWithToken( 'csrf', params );
			} );
		};

		/**
		 * Captcha fields for Wikidata only — never reuse the local wiki's proactive
		 * hCaptcha sitekey; wait for Wikidata's captcha challenge / existing widget.
		 *
		 * @return {jQuery.Promise<Object>}
		 */
		var getWikidataCaptchaFields = function () {
			// Never reuse a local-wiki hCaptcha token against Wikidata
			if ( !captchaWidget || !wikidataCaptchaArmed ) {
				return $.Deferred().resolve( {} ).promise();
			}
			if ( captchaTokenUsed ) {
				return $.when( captchaWidget.updateForFailure() ).then( function () {
					captchaTokenUsed = false;
					return $.when( captchaWidget.getCaptchaDataForSubmission() ).then( function ( data ) {
						captchaTokenUsed = true;
						return data || {};
					} );
				} );
			}
			return $.when( captchaWidget.getCaptchaDataForSubmission() ).then( function ( data ) {
				captchaTokenUsed = true;
				return data || {};
			} );
		};

		/**
		 * Resolve a missing/invalid wgWikibaseItemId via pageprops (fixes "Invalid entity ID"
		 * when the config var is empty but the page is still connected to Wikidata).
		 *
		 * @return {jQuery.Promise}
		 */
		var ensureEntityId = function () {
			if ( isValidEntityId( wgQid ) ) {
				return $.Deferred().resolve( wgQid ).promise();
			}
			return API.get( {
				action: 'query',
				titles: title,
				prop: 'pageprops',
				ppprop: 'wikibase_item',
				formatversion: 2
			} ).then( function ( apiResponse ) {
				var page = apiResponse && apiResponse.query && apiResponse.query.pages &&
					apiResponse.query.pages[ 0 ];
				var item = page && page.pageprops && page.pageprops.wikibase_item;
				if ( isValidEntityId( item ) ) {
					wgQid = item;
					return wgQid;
				}
				return $.Deferred().reject(
					'invalid-entity-id',
					{ error: { code: 'invalid-entity-id', info: 'Invalid entity ID.' } }
				).promise();
			} );
		};

		/**
		 * Save a Wikidata description with CAPTCHA retry and useful errors.
		 *
		 * @param {string} newDescription
		 * @param {string} summary Custom edit summary.
		 * @return {jQuery.Promise}
		 */
		var setWikidataDescription = function ( newDescription, summary ) {
			var attempt = function () {
				return ensureEntityId().then( function () {
					return getWikidataCaptchaFields();
				} ).then( function ( captchaFields ) {
					return setWikidataDescriptionOnce( newDescription, summary, captchaFields )
						.then( function ( apiResponse ) {
							var captchaData;
							logApiWarnings( apiResponse );
							captchaData = extractCaptchaData( apiResponse );
							if ( captchaData ) {
								return handleCaptchaChallenge( captchaData, attempt );
							}
							return apiResponse;
						}, function ( code, result ) {
							var captchaData;
							logApiWarnings( result );
							if ( isCaptchaFailure( code, result ) ) {
								wikidataCaptchaArmed = true;
								captchaData = extractCaptchaData( result ) || {
									type: 'hcaptcha',
									error: 'missing-token'
								};
								return handleCaptchaChallenge( captchaData, attempt );
							}

							return $.Deferred().reject( code, result ).promise();
						} );
				} );
			};
			return attempt();
		};

		/**
		 * This function edits Wikidata descriptions and is used on wikis that aren't enwiki.
		 * Beyond what setWikidataDescription does, it reloads the page on success
		 * and gives an informative error notification.
		 *
		 * @param {string} newDescription
		 * @param {string} summary Custom edit summary.
		 */
		var editWikidataDescription = function ( newDescription, summary ) {
			// Same cleanup as local edits (NBSP from copy/paste)
			newDescription = String( newDescription || '' ).replace( /\u00A0/g, ' ' );
			setWikidataDescription( newDescription, summary ).then(
				function () {
					// Wikidata-only: refresh the strip in place — no full-page reload
					onSaveSucceeded( { description: newDescription } );
				},
				function ( code, result ) {
					if ( code === 'captcha-pending' || code === 'captcha-setup-failed' ) {
						clearProcessing();
						return;
					}
					unlockEditForm();
					clearProcessing();
					mw.notify(
						formatApiErrorMessage( code, result, 'sdh-wd-edit-failed' ),
						{ autoHide: false, type: 'error' }
					);
					mw.log.warn( code, result );
				}
			);
		};

		/**
		 * After a successful local save, optionally update Wikidata and reload.
		 *
		 * @param {string} newDescription
		 * @param {string} [wdSummary]
		 * @return {jQuery.Promise}
		 */
		var finishAfterLocalSave = function ( newDescription, wdSummary ) {
			var shouldWriteWikidata = !!(
				isValidEntityId( wgQid ) &&
				options.SaveWikidata === 'add' &&
				addWikidata &&
				newDescription &&
				newDescription.toLowerCase() !== 'none'
			);

			if ( !shouldWriteWikidata ) {
				// Local wikitext changed — reload so the article lead updates
				onSaveSucceeded( {
					description: newDescription,
					reload: true
				} );
				return $.Deferred().resolve().promise();
			}

			return setWikidataDescription( newDescription, wdSummary ).then(
				function () {
					onSaveSucceeded( {
						description: newDescription,
						reload: true
					} );
				},
				function ( code, result ) {
					var detail;
					if ( code === 'captcha-pending' || code === 'captcha-setup-failed' ) {
						// Keep the page open so the user can complete the Wikidata CAPTCHA
						if ( code === 'captcha-pending' ) {
							mw.notify(
								mw.msg(
									'sdh-partial-local-ok-wd-fail',
									mw.msg( 'sdh-error-captcha' )
								),
								{ autoHide: false, type: 'warn' }
							);
						}
						return;
					}
					detail = formatApiErrorMessage( code, result, 'sdh-wd-edit-failed' );
					mw.notify(
						mw.msg( 'sdh-partial-local-ok-wd-fail', detail ),
						{ autoHide: false, type: 'warn' }
					);
					window.setTimeout( function () {
						window.location.reload();
					}, 2500 );
				}
			);
		};

		/**
		 * This function adds or replaces short descriptions.
		 *
		 * @param {string} newDescription
		 * @param {string} summary Custom edit summary.
		 */
		var editDescription = function ( newDescription, summary ) {
			var replacement, prependText, appendText, text, prependDescription;
			var descriptionForWikidata;

			/**
			 * Helper function to add quotes around text,
			 * used when generating the summary.
			 *
			 * @param {string} textToQuote
			 * @return {string}
			 */
			var quotify = function ( textToQuote ) {
				return '"' + textToQuote + '"';
			};

			/**
			 * Appends, prepends, or replaces the wikitext.
			 * depending on which of text, prependText, and appendText exists.
			 *
			 * @return {jQuery.Promise}
			 */
			var makeEdit = function () {
				var attempt = function () {
					return getCaptchaSubmissionFields().then( function ( captchaFields ) {
						var params = $.extend( {
							action: 'edit',
							section: section,
							text: text,
							title: title,
							prependtext: prependText,
							appendtext: appendText,
							summary: summary,
							nocreate: true,
							minor: options.MarkAsMinor,
							tags: 'shortdesc helper'
						}, captchaFields || {} );

						return API.postWithEditToken( params ).then( function ( apiResponse ) {
							var captchaData;
							logApiWarnings( apiResponse );
							if ( apiResponse && apiResponse.edit && apiResponse.edit.result === 'Failure' ) {
								captchaData = extractCaptchaData( apiResponse );
								if ( captchaData ) {
									return handleCaptchaChallenge( captchaData, attempt );
								}
								return $.Deferred().reject(
									'edit-failure',
									{ error: { code: 'edit-failure', info: JSON.stringify( apiResponse.edit ) } }
								).promise();
							}
							return finishAfterLocalSave( descriptionForWikidata, summary );
						}, function ( code, result ) {
							var captchaData;
							logApiWarnings( result );
							if ( isCaptchaFailure( code, result ) ) {
								captchaData = extractCaptchaData( result ) || {
									type: 'hcaptcha',
									error: code || 'missing-token'
								};
								return handleCaptchaChallenge( captchaData, attempt );
							}
							return $.Deferred().reject( code, result ).promise();
						} );
					} );
				};

				return attempt().then( null, function ( code, result ) {
					if ( code === 'captcha-pending' || code === 'captcha-setup-failed' ) {
						clearProcessing();
						return;
					}
					unlockEditForm();
					clearProcessing();
					mw.notify(
						formatApiErrorMessage( code, result, 'sdh-edit-failed' ),
						{ autoHide: false, type: 'error' }
					);
					mw.log.warn( code, result );
				} );
			};

			/**
			 * Replaces the current local short description with the new one.
			 * If the short description doesn't exist in the text, return false.
			 *
			 * @param {string} wikitextResult Result of getText()
			 * @return {boolean} Whether there was a description in the wikitext
			 * and so whether makeEdit could be called.
			 */
			var replaceAndEdit = function ( wikitextResult ) {
				var output = shortdescInText( wikitextResult );
				var oldtext = output[ 0 ];
				var descriptionFromText = output[ 1 ];
				if ( descriptionFromText ) {
					text = oldtext.replace( PATTERN, replacement );
					makeEdit();
					return true;
				} else {
					return false;
				}
			};

			// Fix manual entry of "none"
			if ( newDescription.toLowerCase() === 'none' ) {
				newDescription = '';
			}

			// Replace hyphens in dates with en dashes
			newDescription = newDescription.replace( DATEPATTERN, DATEREPLACEMENT );

			// Replace non-breaking spaces from copy/paste (PR #19 / issue #17)
			newDescription = newDescription.replace( /\u00A0/g, ' ' );

			descriptionForWikidata = newDescription;

			// Capitalize first letter by default unless editing local description
			if ( !isLocal ) {
				newDescription = (
					newDescription.charAt( 0 ).toUpperCase() +
					newDescription.slice( 1 )
				);
				descriptionForWikidata = newDescription;
			}

			if ( newDescription === '' ) {
				newDescription = 'none';
			}

			// Use 1= if the description has an '='
			if ( newDescription.indexOf( '=' ) !== -1 ) {
				prependDescription = '1=';
			} else {
				prependDescription = '';
			}

			replacement = '{{Short description|' + prependDescription + newDescription + '}}';

			// Link guideline if changing to none description
			summary = summary || mw.message(
				summaryMsg + ( newDescription === 'none' ? '-none' : '' ),
				quotify( pageDescription ),
				quotify( newDescription )
			).plain();

			/**
			 * change = true means there was a previous short description in the wikitext
			 * that needs to be replaced.
			 */
			if ( change ) {
				/**
				 * Get the wikitext again right before making the edit
				 * to avoid issues with edit conflicts, and make the edit.
				 */
				getText().then( function ( result ) {
					if ( !replaceAndEdit( result ) ) {
						editFailed( 'sdh-edit-failed-no-template' );
					}
				}, function ( code, result ) {
					unlockEditForm();
					mw.notify(
						formatApiErrorMessage( code, result, 'sdh-edit-failed' ),
						{ autoHide: false, type: 'error' }
					);
				} );
			} else {
				if ( isRedirect ) {
					appendText = '\n' + replacement;
				} else {
					prependText = replacement + '\n';
				}
				makeEdit();
			}
		};

		/**
		 * Creates input box with save and cancel buttons.
		 * If input box was created before, show it again.
		 * Otherwise, create the input box using OOui.
		 */
		textInput = function () {
			if ( actionField ) {
				$description.addClass( 'sdh-showdescrip-hidden' );
				actionField.toggle( true );
				if ( descriptionInput ) {
					descriptionInput.setValue( emptyPreload ? '' : pageDescription );
				}
				descriptionInput.focus();
			} else {
				mw.loader.using( [ 'oojs-ui-core', 'oojs-ui-widgets', 'oojs-ui.styles.icons-interactions' ] ).then( function () {
					var length, saveInput, buttons, $captchaHost, $hint, items;
					var userCanEdit = !!canEdit && allowEditing;

					// Define the input box, summary box, and buttons.
					descriptionInput = new OO.ui.TextInputWidget( {
						autocomplete: false,
						autofocus: true,
						id: [ 'sdh-descriptionbox' ],
						label: '0',
						value: emptyPreload ? '' : pageDescription,
						placeholder: mw.msg( 'sdh-description-placeholder' )
					} );

					summaryInput = new OO.ui.TextInputWidget( {
						autocomplete: false,
						autofocus: true,
						id: [ 'sdh-summarybox' ],
						placeholder: mw.msg( 'sdh-summary-placeholder' )
					} );

					var saveButton = new OOuiClicky(
						'sdh-save',
						function () {
							saveInput();
						},
						[ 'primary', 'progressive' ]
					);

					var cancelButton = new OOuiClicky(
						'sdh-cancel',
						function () {
							actionField.toggle( false );
							if ( $captchaHost ) {
								$captchaHost.addClass( 'sdh-captcha-hidden' );
							}
							$description.removeClass( 'sdh-showdescrip-hidden' );
						},
						[ 'safe', 'destructive' ]
					);

					var summaryButton = new OOuiClicky(
						'sdh-summary',
						function () {
							summaryInput.toggle();
						},
						[ 'safe' ]
					);

					var settingsButton = new OO.ui.ButtonWidget( {
						icon: 'settings',
						framed: false,
						title: mw.msg( 'sdh-settings-title' ),
						flags: [ 'safe' ],
						classes: [ 'sdh-ooui-clicky' ]
					} ).on( 'click', function () {
						settings.display();
					} );

					/**
					 * On change, update character count label.
					 * If local description has not been modified, prevent
					 */
					var updateOnChange = function () {
						var description = descriptionInput.getValue().trim();
						length = descriptionInput.getInputLength();
						var classes = [ '' ];
						if ( length > 40 ) {
							if ( length > 60 ) {
								classes = [ 'sdh-very-long' ];
							} else {
								classes = [ 'sdh-too-long' ];
							}
						}
						descriptionInput.setLabel(
							$( '<span>' )
								.addClass( classes )
								.text( String( length ) )
						);
						if ( isLocal && description === pageDescription ) {
							saveButton.setDisabled( true );
						} else {
							saveButton.setDisabled( false );
						}
					};

					items = [ saveButton, summaryButton, cancelButton ];

					if ( usinglibSettings ) {
						items.push( settingsButton );
					}

					editFormButtons = items;

					buttons = new OO.ui.ButtonGroupWidget( {
						items: items
					} );

					/**
					 * This is bound to the save button.
					 * Disables all the elements and calls the relevant function
					 * responsible for saving the the entered short description.
					 */
					saveInput = function () {
						var description = descriptionInput.getValue().trim();
						var summary = summaryInput.getValue().trim();
						captchaAutoRetryUsed = false;
						setCaptchaStatus( null );
						lockEditForm();
						if ( onlyEditWikidata ) {
							editWikidataDescription( description, summary );
						} else {
							editDescription( description, summary );
						}
					};

					actionField = new OO.ui.ActionFieldLayout(
						descriptionInput,
						buttons,
						{
							align: 'top',
							id: 'sdh-editbox'
						}
					);

					summaryInput.toggle( false );

					$captchaHost = $( '<div>' )
						.attr( {
							id: 'sdh-captcha',
							role: 'region',
							'aria-label': mw.msg( 'sdh-error-captcha' )
						} )
						.addClass( 'sdh-captcha-host sdh-captcha-hidden' );
					captchaContainerEl = $captchaHost[ 0 ];

					$hint = $( '<div>' ).addClass( 'sdh-edit-hints' );
					if ( !userCanEdit ) {
						$hint.append(
							$( '<p>' )
								.addClass( 'sdh-permission-hint' )
								.text( mw.msg( 'sdh-permission-cannot-edit-hint' ) )
						);
					}

					// Initial character count
					updateOnChange();

					descriptionInput.on( 'change', updateOnChange );
					descriptionInput.on( 'enter', saveInput );

					summaryInput.on( 'enter', saveInput );
					summaryInput.on( 'toggle', function ( visible ) {
						if ( visible ) {
							summaryInput.focus();
						} else {
							descriptionInput.focus();
						}
					} );

					actionField.$element.append( summaryInput.$element );
					actionField.$element.append( $hint );
					actionField.$element.append( $captchaHost );

					// Hide previous displayed clickies and add to DOM
					$description.addClass( 'sdh-showdescrip-hidden' );
					$sdh.append( actionField.$element );

					// Warm ConfirmEdit for local edits when this wiki requires CAPTCHA.
					// Wikidata-only saves wait for Wikidata's own challenge (keys differ).
					if ( !onlyEditWikidata ) {
						mw.loader.using( 'ext.confirmEdit.CaptchaWidget' ).then( function () {
							var needed = mw.libs.confirmEdit.CaptchaWidget.static.captchaNeededForEdit();
							if ( !needed ) {
								return;
							}
							return ensureCaptchaWidget( { type: needed } );
						} ).then( null, function () {
							/* ConfirmEdit optional on non-WMF installs */
						} );
					}

					descriptionInput.focus();
				} );
			}
		};

		/**
		 * Create the html and append it to the DOM
		 *
		 * @param {Object} textElement
		 * @param {Array<Clicky>} clickyElements
		 * @param {InfoClickyPopup} popupElement
		 */
		var updateSDH = function ( textElement, clickyElements, popupElement ) {
			if ( popupElement ) {
				clickyElements.push( popupElement );
			}

			$description.append( textElement );

			if ( clickyElements.length > 0 ) {
				$clickies.append( clickyElements );
				$description.append( $clickies );
			}

			$sdh.append( $description );
			$sdh.addClass( 'noprint' );

			var hideSDH = function () {
				$sdh.addClass( 'sdh-ve-hidden' );
			};

			var showSDH = function () {
				$sdh.removeClass( 'sdh-ve-hidden' );
			};

			$.ready.then( function () {
				// Undo padding used to fix content jump
				mw.util.addCSS( '.skin-vector.ns-0 #mw-content-subtitle::after {content: none;}' );
				// Add the main div to the subtitle
				mw.util.addSubtitle( $sdh[ 0 ] );

				mw.hook( 've.activationComplete' ).add( function () {
					hideSDH();
				} );

				mw.hook( 've.deactivationComplete' ).add( function () {
					showSDH();
				} );

			} );
		};

		/**
		 * Disable all buttons and create processing (...) animation
		 * Used by export and import buttons.
		 */
		var setProcessing = function () {
			var x;
			var $processing = $( '<div>' )
				.addClass( 'sdh-processing' );
			// Disable all clicky buttons
			$clickies
				.children( '.sdh-clicky' )
				.addClass( 'sdh-clicky-disabled' )
				.children( 'a' )
				.off();

			// Add processing ... animation
			$description.append( $processing );

			for ( x = 0; x < 3; x++ ) {
				$processing.append(
					$( '<div>' )
						.addClass( [
							'sdh-processing-dot',
							'sdh-processing-dot-' + x
						] )
						.text( '.' )
				);
			}
		};

		/**
		 * Texts, clickies, and popups contain
		 * elements that could make up the initial display.
		 */
		var texts = {
			noDescription: $( '<span>' )
				.addClass( 'sdh-no-description' )
				.text( mw.msg( 'sdh-no-description' ) ),
			missingDescription: $( '<span>' )
				.addClass( 'sdh-missing-description' )
				.html( mw.msg( 'sdh-missing-description', mw.msg( 'sdh-' + ( isRedirect ? 'redirect' : 'article' ) + '-label' ) ) ),
			pageDescription: $( '<span>' )
				.addClass( 'mw-page-description ' )
				.text( pageDescription + ( appendWDDescription ?
					( ' (Wikidata: ' + wikidataDescription + ')' ) : '' ) )
		};

		var clickies = {
			add: new Clicky(
				'sdh-add',
				function () {
					summaryMsg = 'sdh-summary-adding';
					addWikidata = true; // Description should be added to wikidata in this case
					textInput();
				}
			),
			addNone: new Clicky(
				'sdh-add',
				function () {
					summaryMsg = 'sdh-summary-changing';
					change = true;
					emptyPreload = true;
					textInput();
				}
			),
			addUseless: new Clicky(
				'sdh-add',
				function () {
					summaryMsg = 'sdh-summary-adding-local';
					emptyPreload = true;
					textInput();
				}
			),
			edit: new Clicky(
				'sdh-edit',
				function () {
					summaryMsg = 'sdh-summary-changing';
					change = true;
					textInput();
				}
			),
			editimport: new Clicky(
				'sdh-editimport',
				function () {
					summaryMsg = 'sdh-summary-adding-local';
					textInput();
				}
			),
			export: new Clicky(
				'sdh-export',
				function () {
					setProcessing();
					editWikidataDescription( pageDescription );
				}
			),
			import: new Clicky(
				'sdh-import',
				function () {
					setProcessing();
					summaryMsg = 'sdh-summary-importing-wikidata';
					editDescription( pageDescription );
				}
			),
			override: new Clicky(
				'sdh-override',
				function () {
					summaryMsg = 'sdh-summary-adding-custom';
					textInput();
				}
			),
			wikidataLink: $( '<span>' )
				.addClass( [
					'sdh-clicky',
					'sdh-wikidata-description'
				] )
				.append( $( '<a>' )
					.attr( 'href', 'https://www.wikidata.org/wiki/Special:SetLabelDescriptionAliases/' + wgQid + '/' + language )
					.text( mw.msg( 'sdh-wikidata-link-label' ) )
				)
		};

		var popups = {
			disambig: new InfoClickyPopup(
				mw.message( 'sdh-disambig-popup' ).plain()
			),
			noDescription: new InfoClickyPopup(
				mw.message( 'sdh-no-description-popup' ).plain()
			),
			override: new InfoClickyPopup(
				mw.message( 'sdh-override-popup' ).plain()
			),
			useless: new InfoClickyPopup(
				mw.message( 'sdh-useless-popup' ).plain()
			)
		};

		/**
		 * Depending on various factors, such as
		 * whether the description exists,
		 * whether the description is on wikidata or not,
		 * and whether the page is in mainspace,
		 * this code determines what elements should make up the initial display.
		 * updateSDH() is then called to generate the html
		 * and add that to the DOM.
		 *
		 * @param {Object} wikitextResult
		 */
		var determineElements = function ( wikitextResult ) {
			/**
			 * The description as determined from the wikitext.
			 *
			 * @type {string}
			 */
			var descriptionFromText;

			/**
			 * The short description or a message saying no description exists etc.
			 *
			 * @type {Object}
			 */
			var textElement;

			/**
			 * What the relevant buttons ("clickies") are.
			 *
			 * @type {Array<Clicky>}
			 */
			var clickyElements = [];

			/**
			 * What clickable popup explanation is there if any
			 *
			 * @type {InfoClickyPopup}
			 */
			var popupElement;

			/**
			 * Whether the description is none
			 *
			 * @type {boolean}
			 */
			var isNone;

			// Whether to show "Missing article description" if applicable
			var showMissing = (
				( namespace === 0 || namespace === 118 ) &&
				( !isRedirect || options.AddToRedirect )
			);

			// If not enwiki, complete logic for non-enwiki case and exit.
			if ( onlyEditWikidata ) {
				if ( pageDescription ) {
					textElement = texts.pageDescription;
					clickyElements.push( clickies.edit );
				} else if ( showMissing ) {
					textElement = texts.missingDescription;
					clickyElements.push( clickies.add );
				}
				if ( !allowEditing ) {
					clickyElements = [];
				}
				updateSDH( textElement, clickyElements, popupElement );
				return;
			}

			/**
			 * Determine if the short description is in the wikitext
			 * or if it is generated by an infobox.
			 */
			descriptionFromText = shortdescInText( wikitextResult )[ 1 ];

			/**
			 * Determine if the description is none.
			 */
			isNone = descriptionFromText && descriptionFromText.toLowerCase() === 'none';

			// Show wikidata link at beginning if displaying non-local description.
			if ( pageDescription && !isLocal ) {
				clickyElements.push( clickies.wikidataLink );
			}

			if ( isNone ) {
				// Handle {{Short description|none}}
				isLocal = true;
				textElement = texts.noDescription;
				clickyElements.push( clickies.addNone );
				popupElement = popups.noDescription;
			} else {
				// Handle remaining cases
				if ( pageDescription ) {
					textElement = texts.pageDescription;
					if ( isLocal ) {
						if ( descriptionFromText ) {
							clickyElements.push( clickies.edit );
						} else {
							if ( disambigPage ) {
								popupElement = popups.disambig;
							} else {
								clickyElements.push( clickies.override );
								popupElement = popups.override;
							}
						}
					} else {
						if ( uselessDescription ) {
							popupElement = popups.useless;
							clickyElements.push(
								clickies.addUseless
							);
						} else {
							clickyElements.push(
								clickies.import,
								clickies.editimport
							);
						}
					}
				} else if ( showMissing ) {
					textElement = texts.missingDescription;
					clickyElements.push( clickies.add );
				}
			}

			// Don't show clickies for editing if not allowing editing
			if ( !allowEditing ) {
				clickyElements = [];
			}

			if ( isLocal && !isNone && options.ExportButton ) {
				clickyElements.push( clickies.export );
			}

			updateSDH( textElement, clickyElements, popupElement );
		};

		if ( callPromiseText ) {
			callPromiseText.then( function ( wikitextResult ) {
				determineElements( wikitextResult );
			} );
		} else {
			determineElements();
		}
	};

	$.when( callPromiseDescription, callPromiseWDDescription ).then( onResponses );
};

/* Load if viewing a page normally (not in diff view) */
if (
	mw.config.get( 'wgIsArticle' ) &&
	!mw.config.get( 'wgDiffOldId' ) &&
	mw.config.get( 'wgArticleId' ) !== 0
) {
	/**
	 * Commented out due to issues reported at
	 * [[Special:PermaLink/925885151#Doubled_short_descriptions_from_Template:Infobox_settlement]].
	 * Fire on postEdit hook to load after Visual Editor saves,
	 * as VE does not actually reload the page.
	 * Unfortunately, postEdit fires both after regular edits and VE edits,
	 * so duplicate instances will be caused after a regular edit if run always
	 * on postEdit.
	 * window.sdh.hasRun is set to true below, and will be undefined after a proper reload,
	 * but not after a dynamic VE reload.
	 * FIXME: Post edit hook fires too early, meaning if an editor adds a short description using VE
	 * it won't show the right description.
	 *
	 * mw.hook( 'postEdit' ).add( function () {
	 * if ( window.sdh.hasRun ) {
	 * window.sdh.main();
	 * }
	 * } );
	 *
	 * if ( !window.sdh.hasRun ) { // Don't run twice
	 * window.sdh.hasRun = true;
	 * window.sdh.initMessages();
	 * window.sdh.main();
	 * }
	 */
	window.sdh.initMessages();
	window.sdh.main();
}
// </nowiki>
