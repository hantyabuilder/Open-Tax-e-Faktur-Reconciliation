import React, { useState } from 'react';
import { GitBranch, FileCode, CheckCircle2, Download, Terminal } from 'lucide-react';

export const DocsExportView: React.FC = () => {
  const [activeDoc, setActiveDoc] = useState('README');

  const readmeContent = `# Open Tax e-Faktur & VAT Reconciliation System (open-tax-efaktur-reconciliation)
v1.0 Production-Usable Open Source Alternative to OnlinePajak, Mekari Klikpajak, and Avalara.

## Monorepo Architecture
- \`apps/api\` : Fastify / Node.js backend with Drizzle ORM & PostgreSQL 16
- \`apps/web\` : React 19 + TypeScript + Vite + Tailwind CSS + TanStack Table
- \`packages/database\` : PostgreSQL schema & migrations
- \`packages/shared\` : Shared decimal.js VAT calculation formulas & validation types

## Quick Start
\`\`\`bash
pnpm install
pnpm db:seed
pnpm dev
\`\`\`

## License
Apache-2.0 Open Source.
`;

  const dockerfileContent = `FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
`;

  const composeContent = `version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: opentax
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: secretpassword
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:secretpassword@postgres:5432/opentax
      - PORT=3000
    depends_on:
      - postgres

volumes:
  pgdata:
`;

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-indigo-600 p-2.5 rounded-xl text-white">
            <GitBranch className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Monorepo Architecture & Production Deployment Files</h3>
            <p className="text-xs text-slate-400">Complete repository structure, Docker configurations, and open-source documentation.</p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 border-b border-slate-800 pb-4">
          {['README', 'Dockerfile', 'docker-compose.prod.yml'].map(doc => (
            <button
              key={doc}
              onClick={() => setActiveDoc(doc)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                activeDoc === doc ? 'bg-indigo-600 text-white shadow' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {doc}
            </button>
          ))}
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-x-auto max-h-96">
          <pre>
            {activeDoc === 'README' && readmeContent}
            {activeDoc === 'Dockerfile' && dockerfileContent}
            {activeDoc === 'docker-compose.prod.yml' && composeContent}
          </pre>
        </div>
      </div>
    </div>
  );
};
