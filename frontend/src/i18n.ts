const en = {
  title: 'Receipt counter',
  language: 'മലയാളം',
  checking: 'Checking the server…',
  connected: 'Server and database are working.',
  failed: 'Cannot reach the server or database. Nothing can be saved.',
  retry: 'Try again',
}

const ml: typeof en = {
  title: 'രസീത് കൗണ്ടർ',
  language: 'English',
  checking: 'സെർവർ പരിശോധിക്കുന്നു…',
  connected: 'സെർവറും ഡാറ്റാബേസും പ്രവർത്തിക്കുന്നു.',
  failed: 'സെർവറുമായോ ഡാറ്റാബേസുമായോ ബന്ധപ്പെടാൻ കഴിയുന്നില്ല. ഒന്നും സേവ് ചെയ്യാനാവില്ല.',
  retry: 'വീണ്ടും ശ്രമിക്കുക',
}

export const text = { en, ml }
export type Language = keyof typeof text
