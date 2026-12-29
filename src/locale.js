import en from './locales/en.json' with {type:'json'}
import es from './locales/es.json' with {type:'json'}

const spanish = { ...en, ...es }
export function messages(locale) {
  return typeof locale === 'string' && /^es(?:[-_]|$)/i.test(locale.trim()) ? spanish : en
}
