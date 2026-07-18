const fs = require('fs');
const ptPath = 'apps/front/src/i18n/locales/pt.json';
const enPath = 'apps/front/src/i18n/locales/en.json';

const pt = JSON.parse(fs.readFileSync(ptPath, 'utf8'));
pt.curriculoComIa = {
  "titlePrefix": "Pare de ser rejeitado pelos robôs do RH.",
  "titleHighlight": "Adapte seu currículo com IA.",
  "subtitle": "Cole a descrição da vaga, envie seu currículo atual e receba em segundos uma versão otimizada <0>priorizando suas experiências mais relevantes</0> para passar na triagem (ATS).",
  "ctaHelper": "Primeiro teste 100% grátis. Sem cadastro ou cartão."
};
fs.writeFileSync(ptPath, JSON.stringify(pt, null, 2));

const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
en.curriculoComIa = {
  "titlePrefix": "Stop getting rejected by HR robots.",
  "titleHighlight": "Tailor your resume with AI.",
  "subtitle": "Paste the job description, upload your current resume and receive an optimized version in seconds, <0>prioritizing your most relevant experiences</0> to pass the ATS screening.",
  "ctaHelper": "First test 100% free. No sign-up or credit card."
};
fs.writeFileSync(enPath, JSON.stringify(en, null, 2));

console.log("Done");
