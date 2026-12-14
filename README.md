# SaaS metrics dashboard

[English](#english) · [Português](#português) · [Español](#español)

## English

**Live demo:** https://samukaninja.github.io/saas-metrics-dashboard/

A revenue analytics dashboard for **Orbitly**, a fictional B2B SaaS company. It shows the numbers a founder or a finance team checks every month: MRR, ARR, churn, net revenue retention, ARPU, LTV, MRR movements and cohort retention, plus a searchable customer list.

Everything runs in the browser. The demo data is generated from a fixed seed, so it is fictional but the same on every build, and every metric is computed from raw customer events rather than hard-coded.

### Features

- **KPI cards** for MRR, ARR, active customers, net new MRR, customer churn, net revenue retention, ARPU and LTV, each with the change from the previous month and a sparkline.
- **MRR growth** area chart with a 6 month, 12 month or all-time range.
- **MRR movements**: new, expansion, contraction and churned revenue per month, with net new MRR as a line. Losses are drawn below the axis.
- **Revenue by plan** donut and table.
- **Cohort retention heatmap**: share of each signup month still paying N months later.
- **Customer table** with search, plan and status filters, sortable columns and pagination.
- **Default user profile**: you are signed in as a demo user (Alex Morgan, Head of Finance). Edit the name, email, role, company name and language from the account menu.
- **Test mode**: turn it on to add, edit and delete customers, record upgrades, downgrades and cancellations, reset to the demo data or start from zero. The data is saved in your browser's `localStorage`, never sent anywhere, and every metric and chart is recalculated from it.
- **Three languages**: English, Portuguese and Spanish, picked from the browser language or the switcher in the header. Numbers, currency, months and country names follow the chosen language.
- Light and dark theme that follows the system setting and remembers your choice.
- Keyboard and screen reader friendly: real buttons and tables, `aria-sort`, labelled controls, tooltips that also open on focus.
- Static export, deployed to GitHub Pages by GitHub Actions on every push.

### Tech

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, static export), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4 |
| Charts | Recharts 3 |
| Icons | Lucide |
| Tests | Vitest |
| CI/CD | GitHub Actions + GitHub Pages |

### How the metrics are calculated

All values are in cents and computed in [`src/lib/metrics.ts`](src/lib/metrics.ts).

| Metric | Definition |
| --- | --- |
| MRR | Sum of every customer's monthly recurring revenue at the end of the month |
| ARR | MRR × 12 |
| New / expansion / contraction / churned MRR | Each customer's change from the previous month, classified by direction. The bridge always balances: `MRR(n) = MRR(n−1) + new + expansion − contraction − churned` |
| Customer churn | Customers lost in the month ÷ customers active at the start of the month |
| Net revenue retention (NRR) | Today's MRR from customers who were paying 12 months ago ÷ their MRR back then |
| ARPU | MRR ÷ active customers |
| LTV | ARPU ÷ six-month average customer churn |
| Cohort retention | Share of a signup month's customers with MRR above zero N months later |

The tests in [`src/lib/metrics.test.ts`](src/lib/metrics.test.ts) check these rules on a small hand-made fixture and check that the MRR bridge balances for every month of the generated data.

### Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests
npm run lint     # type check
npm run build    # static site in ./out
```

### Project structure

```
src/
  app/            layout, global styles and the page
  components/     dashboard, KPI cards, charts, cohort heatmap, customer table
  lib/
    data.ts       seeded demo data generator
    metrics.ts    pure functions for every metric
    months.ts     month arithmetic and labels
    format.ts     currency, percent and month formatting per language
    i18n.ts       English, Portuguese and Spanish texts
    workspace.ts  test mode: validation and browser storage
    profile.ts    default user profile
```

### About

Built by [Samuel Vieira](https://github.com/SAMUKANINJA), full stack developer focused on front-end. Most of my production work is private, so this repository is a public sample of how I structure a front-end project. Orbitly and its customers are fictional.

### License

MIT

## Português

**Demo no ar:** https://samukaninja.github.io/saas-metrics-dashboard/

Painel de análise de receita da **Orbitly**, uma empresa SaaS B2B fictícia. Mostra os números que um fundador ou o time financeiro acompanha todo mês: MRR, ARR, churn, retenção líquida de receita (NRR), ARPU, LTV, movimentações de MRR e retenção por coorte, além de uma lista de clientes com busca.

Tudo roda no navegador. Os dados são gerados a partir de uma semente fixa, então são fictícios mas iguais em todo build, e cada métrica é calculada a partir dos eventos brutos dos clientes, sem valores fixos no código.

### Funcionalidades

- **Cards de KPI** para MRR, ARR, clientes ativos, MRR líquido novo, churn de clientes, NRR, ARPU e LTV, cada um com a variação em relação ao mês anterior e um minigráfico.
- **Gráfico de crescimento do MRR** com período de 6 meses, 12 meses ou todo o histórico.
- **Movimentações de MRR**: receita nova, expansão, contração e churn por mês, com o MRR líquido novo como linha.
- **Receita por plano** em gráfico de rosca e tabela.
- **Mapa de calor de retenção por coorte**: quanto de cada mês de cadastro continua pagando N meses depois.
- **Tabela de clientes** com busca, filtros de plano e status, ordenação e paginação.
- **Perfil de usuário padrão**: você entra como um usuário de demonstração (Alex Morgan, diretor(a) financeiro(a)). Nome, e-mail, cargo, nome da empresa e idioma podem ser editados pelo menu da conta.
- **Modo teste**: ligue para adicionar, editar e excluir clientes, registrar upgrades, downgrades e cancelamentos, voltar aos dados de demonstração ou começar do zero. Os dados ficam salvos no `localStorage` do seu navegador, não são enviados para lugar nenhum, e todas as métricas e gráficos são recalculados a partir deles.
- **Três idiomas**: inglês, português e espanhol, escolhidos pelo idioma do navegador ou pelo seletor no topo. Números, moeda, meses e nomes de países seguem o idioma escolhido.
- Tema claro e escuro que segue o sistema e lembra a sua escolha.
- Acessível por teclado e leitor de tela.
- Exportação estática, publicada no GitHub Pages pelo GitHub Actions a cada push.

### Tecnologias

Next.js 16 (App Router, exportação estática), React 19, TypeScript (strict), Tailwind CSS 4, Recharts 3, Lucide, Vitest, GitHub Actions e GitHub Pages.

### Como rodar localmente

Precisa do Node.js 20 ou mais novo.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # testes unitários
npm run lint     # checagem de tipos
npm run build    # site estático em ./out
```

As regras de cada métrica estão em [`src/lib/metrics.ts`](src/lib/metrics.ts) e são testadas em [`src/lib/metrics.test.ts`](src/lib/metrics.test.ts), inclusive a conferência de que a ponte de MRR fecha em todos os meses.

Feito por [Samuel Vieira](https://github.com/SAMUKANINJA), desenvolvedor full stack com foco em front-end. A Orbitly e seus clientes são fictícios. Licença MIT.

## Español

**Demo en línea:** https://samukaninja.github.io/saas-metrics-dashboard/

Panel de análisis de ingresos de **Orbitly**, una empresa SaaS B2B ficticia. Muestra los números que un fundador o el equipo de finanzas revisa cada mes: MRR, ARR, churn, retención neta de ingresos (NRR), ARPU, LTV, movimientos de MRR y retención por cohorte, además de una lista de clientes con búsqueda.

Todo funciona en el navegador. Los datos se generan a partir de una semilla fija, así que son ficticios pero iguales en cada build, y cada métrica se calcula a partir de los eventos de los clientes, sin valores fijos en el código.

### Funcionalidades

- **Tarjetas de KPI** para MRR, ARR, clientes activos, MRR neto nuevo, churn de clientes, NRR, ARPU y LTV, cada una con la variación respecto al mes anterior y un minigráfico.
- **Gráfico de crecimiento del MRR** con rango de 6 meses, 12 meses o todo el historial.
- **Movimientos de MRR**: ingresos nuevos, expansión, contracción y churn por mes, con el MRR neto nuevo como línea.
- **Ingresos por plan** en gráfico de dona y tabla.
- **Mapa de calor de retención por cohorte**: qué parte de cada mes de alta sigue pagando N meses después.
- **Tabla de clientes** con búsqueda, filtros de plan y estado, ordenación y paginación.
- **Perfil de usuario predeterminado**: entras como un usuario de demostración (Alex Morgan, director(a) financiero(a)). Nombre, correo, cargo, nombre de la empresa e idioma se editan desde el menú de la cuenta.
- **Modo de prueba**: actívalo para agregar, editar y eliminar clientes, registrar mejoras de plan, reducciones y cancelaciones, volver a los datos de demostración o empezar desde cero. Los datos se guardan en el `localStorage` de tu navegador, nunca se envían a ningún lado, y todas las métricas y gráficos se recalculan a partir de ellos.
- **Tres idiomas**: inglés, portugués y español, según el idioma del navegador o el selector de la parte superior. Números, moneda, meses y nombres de países siguen el idioma elegido.
- Tema claro y oscuro que sigue al sistema y recuerda tu elección.
- Accesible con teclado y lector de pantalla.
- Exportación estática, publicada en GitHub Pages con GitHub Actions en cada push.

### Tecnologías

Next.js 16 (App Router, exportación estática), React 19, TypeScript (strict), Tailwind CSS 4, Recharts 3, Lucide, Vitest, GitHub Actions y GitHub Pages.

### Cómo ejecutarlo localmente

Requiere Node.js 20 o más reciente.

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # pruebas unitarias
npm run lint     # verificación de tipos
npm run build    # sitio estático en ./out
```

Las reglas de cada métrica están en [`src/lib/metrics.ts`](src/lib/metrics.ts) y se prueban en [`src/lib/metrics.test.ts`](src/lib/metrics.test.ts), incluida la comprobación de que el puente de MRR cuadra en todos los meses.

Hecho por [Samuel Vieira](https://github.com/SAMUKANINJA), desarrollador full stack enfocado en front-end. Orbitly y sus clientes son ficticios. Licencia MIT.
