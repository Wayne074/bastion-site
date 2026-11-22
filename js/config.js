/*
 * Bastion Security Research — site configuration.
 *
 * TODO(launch): CONTACT_EMAIL is a PLACEHOLDER. Replace it with the real
 * address and set CONTACT_IS_PLACEHOLDER to false. This is the only place
 * the address needs to change (also update the mailto: fallbacks in
 * index.html if you want the site to work with JavaScript disabled).
 */
window.BASTION_CONFIG = {
  CONTACT_EMAIL: "contact@example.com",   // <-- PLACEHOLDER: replace before launch
  CONTACT_IS_PLACEHOLDER: true,            // <-- set to false once the real address is in
  CONTACT_SUBJECT: "Security assessment inquiry",

  // Observation Room: which scenario plays by default (id from js/scenarios/*.js).
  DEFAULT_SCENARIO: "demo-001"
};
