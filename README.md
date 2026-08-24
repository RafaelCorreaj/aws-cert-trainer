# AWS Cert Trainer — MVP (Expo / React Native)

Base do MVP descrito em `aws_cert_trainer_conceito_mvp.docx`: treino por domínio,
simulados, revisão de erros, progresso e readiness score — para a certificação
**AWS Certified Cloud Practitioner (CLF-C02)**.

## Rodando o projeto

Pré-requisitos: Node.js 18+, npm, e o app **Expo Go** no celular (ou emulador
Android/iOS configurado).

```bash
cd aws-cert-trainer
npm install
npx expo start
```

Escaneie o QR code com o Expo Go (Android) ou a câmera (iOS) para abrir no
celular. Também dá pra rodar `npx expo start --web` para testar no navegador
enquanto ajusta layout.

## O que já está implementado

- Seleção de certificação (estrutura pronta para múltiplas, MVP usa só CLF-C02)
- Treino por domínio, simulado rápido (10/20), simulado completo ponderado
- Revisão de erros (fila automática de questões erradas)
- Explicação pedagógica por questão (por que a certa é certa e as erradas erram)
- Progresso por domínio + readiness score (fórmula determinística, fase 1)
- Persistência local via AsyncStorage (sem backend ainda — ver abaixo)
- **200 questões originais**, uma arquivo por domínio em `src/data/seed/`,
  agregadas em `src/data/questions.js`, distribuídas proporcionalmente ao peso
  oficial dos domínios do exame CLF-C02:
  - Cloud Concepts: 48 (24%) — `seed/cloudConcepts.js`
  - Security and Compliance: 60 (30%) — `seed/securityCompliance.js`
  - Cloud Technology and Services: 68 (34%) — `seed/cloudTechnology.js`
  - Billing, Pricing and Support: 24 (12%) — `seed/billingSupport.js`
  - Mix de dificuldade: 36 easy / 135 medium / 29 hard
  - `review_status: "draft"` em todas — nenhuma foi revisada por um humano
    certificado ainda (ver seção "Revisão pendente" abaixo)

## O que falta para virar produto real (na ordem sugerida pelo roadmap do doc)

1. **Backend/API** — hoje tudo roda local no dispositivo. Próximo passo é uma
   API (ex: NestJS, já é sua stack no EventFlow) para servir questões,
   autenticação e sincronizar progresso entre dispositivos.
2. **Revisão técnica humana** — as 200 questões são rascunho gerado com rigor
   técnico (fatos verificáveis do exam guide oficial), mas ainda precisam de
   revisão por alguém certificado antes de `review_status: "reviewed"`. Depois
   disso, migram para um banco real (Postgres) com o painel editorial da Fase 2.
3. **Autenticação** — login simples (Fase 1 do roadmap). Dá pra usar Cognito,
   Firebase Auth ou um provedor próprio via NestJS.
4. **Ícone, splash e ajustes de branding** — hoje o app usa laranja AWS (#FF9900)
   com moderação. Antes de publicar, revisar as regras de uso de marca da AWS
   (o app não pode parecer oficial/afiliado).
5. **Build para as lojas** — usar EAS Build (`eas build`) quando for hora de
   gerar `.ipa`/`.aab` para TestFlight e Play Console.

## Estrutura

```
App.js
src/
  theme.js                    tokens de cor, espaçamento, tipografia
  data/
    questions.js               agrega os 4 seeds + certificações/domínios
    seed/
      cloudConcepts.js          48 questões
      securityCompliance.js     60 questões
      cloudTechnology.js        68 questões
      billingSupport.js         24 questões
  context/ProgressContext.js   estado de progresso + persistência local
  navigation/AppNavigator.js   stack de navegação
  screens/
    CertificationSelectScreen.js
    DomainPracticeScreen.js
    QuizScreen.js
    ResultScreen.js
    ReviewErrorsScreen.js
    ProgressScreen.js
```

## Revisão pendente

As 200 questões são rascunho técnico — geradas com rigor sobre fatos públicos e
verificáveis do exam guide (nomes de serviço, comportamento, diferenças entre
serviços similares), mas **nenhuma foi revisada por um humano certificado**.
Antes de qualquer questão ir para produção:

1. Revisar tecnicamente cada questão (principalmente as `difficulty: "hard"`,
   que envolvem comparações mais sutis entre serviços).
2. Corrigir qualquer imprecisão encontrada.
3. Trocar `review_status: "draft"` para `"reviewed"` apenas questão por questão,
   nunca em lote — é exatamente o controle de qualidade que o painel editorial
   da Fase 2 do roadmap deve automatizar.

## Nota sobre integridade de conteúdo

Todas as questões deste seed são originais, escritas a partir dos domínios
públicos do exame guide oficial — não reproduzem nem se baseiam em questões
reais de prova. Mantenha esse princípio ao alimentar o banco real.
