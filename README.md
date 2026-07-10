# Auto Escola Aquino — Site

Site institucional e de agendamento da **Auto Escola Aquino** (Cuiabá / MT).

## Produção (Vercel)

**URL:** https://autoescola-aquino.vercel.app

Dashboard: https://vercel.com/renan-modestos-projects/autoescola-aquino

```bash
# Redeploy produção
vercel --prod --yes
```

## Como abrir localmente

A pasta servida é `public/`. Abra `public/index.html` no navegador ou:

```bash
# Python (na raiz do projeto)
python -m http.server 5500 --directory public

# Vercel dev
vercel dev
```

## O que tem no site

- Identidade visual com a **logo oficial** (semáforo amarelo)
- Serviços: 1ª habilitação, adição, mudança de categoria, renovação, aulas práticas, reciclagem
- Exames: médico, psicotécnico, teórico, prático, toxicológico, reciclagem
- Categorias A, B, AB, C, D, E
- Passo a passo do processo da CNH
- Unidades (CPA II, Centro, Industriário, Chapada) com mapa
- **Agendamento online** com validação, máscaras de telefone/CPF, horários e LGPD
- Agendamentos salvos no `localStorage` do navegador
- Botão para enviar o pedido pelo **WhatsApp**
- FAQ, contatos e link do Google Maps

## Contatos usados no site

- Telefone: **(65) 3052-1060**
- E-mail: **atendimento@autoescolaaquino.com.br**
- Centro: Av. Tenente Coronel Duarte, 87 — Cuiabá/MT
- Mapa CPA II: https://maps.app.goo.gl/xG3KtM4m1UBtHUeC9

## Pasta

```
autoescola-aquino/
├── index.html
├── css/styles.css
├── js/app.js
├── public/
│   ├── logo.png
│   ├── logo-wide.png
│   └── ...
└── README.md
```

## Próximos passos (opcional)

- Conectar o formulário a e-mail (Formspree, EmailJS) ou backend
- Integrar WhatsApp Business API / CRM
- Ajustar telefones e endereços exatos de cada unidade
- Hospedar (Vercel, Netlify, GitHub Pages ou hospedagem própria)
