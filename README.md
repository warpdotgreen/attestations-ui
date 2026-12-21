This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

## Deploy to Cloudflare Workers

The static build uses Node.js 24.

```sh
npm ci --ignore-scripts
NEXT_PUBLIC_DEPLOY_TARGET=cloudflare npm run build
```

The application reads `NEXT_PUBLIC_API_URL` at build time. The tracked
`.env` points to the public attestations API. For a local build against a
different API, set that variable with a trailing slash.

The **Cloudflare** workflow builds `out/` on pull requests and pushes to
`master`. After adding the `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets, run the workflow manually from
`master` to publish the `attestations-ui` Worker at its `workers.dev` URL.
The workflow keeps the Cloudflare credentials in the deploy step.

Verify the validator list, API access, Chia and EVM wallet flows, and WASM
loading at the Worker URL before routing `attestations.warp.green` to it.
Coordinate the public switch with the seven-validator API rollout in WG-40.
