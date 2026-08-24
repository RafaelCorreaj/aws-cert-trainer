// Banco de questões (SEED) para desenvolvimento e validação de conteúdo.
// Regra do produto: questões ORIGINAIS baseadas nos domínios oficiais publicados
// pela AWS (Exam Guide CLF-C02), nunca "brain dumps" ou itens reproduzidos de
// provas reais. Distribuição proporcional ao peso oficial dos domínios:
//   Cloud Concepts 24% (48) | Security & Compliance 30% (60) |
//   Cloud Technology 34% (68) | Billing/Support 12% (24) = 200 questões
//
// Cada domínio vive em seu próprio arquivo em ./seed/ para facilitar revisão
// incremental. review_status: "draft" em todas — revisão técnica humana é
// obrigatória antes de promover qualquer questão para "reviewed" e uso em
// produção (ver seção 7 do documento de conceito).

import { CLOUD_CONCEPTS } from './seed/cloudConcepts';
import { SECURITY_COMPLIANCE } from './seed/securityCompliance';
import { CLOUD_TECHNOLOGY } from './seed/cloudTechnology';
import { BILLING_SUPPORT } from './seed/billingSupport';

export const CERTIFICATIONS = [
  {
    id: 'clf-c02',
    name: 'AWS Certified Cloud Practitioner',
    code: 'CLF-C02',
    domains: [
      { id: 'cloud-concepts', name: 'Conceitos de Nuvem', weight: 0.24 },
      { id: 'security-compliance', name: 'Segurança e Conformidade', weight: 0.30 },
      { id: 'cloud-technology', name: 'Tecnologia de Nuvem', weight: 0.34 },
      { id: 'billing-support', name: 'Billing, Pricing e Suporte', weight: 0.12 },
    ],
  },
];

export const QUESTIONS = [
  ...CLOUD_CONCEPTS,
  ...SECURITY_COMPLIANCE,
  ...CLOUD_TECHNOLOGY,
  ...BILLING_SUPPORT,
];

export function getQuestionsByCertification(certificationId) {
  return QUESTIONS.filter((q) => q.certification === certificationId);
}

export function getQuestionsByDomain(certificationId, domainId) {
  return QUESTIONS.filter(
    (q) => q.certification === certificationId && q.exam_domain === domainId
  );
}
