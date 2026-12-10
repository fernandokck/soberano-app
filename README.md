# Soberano — App

App web da conta digital Soberano (HTML + Tailwind, sem framework), publicado na Vercel.

```bash
npm install
npm run build   # gera dist/index.html, dist/app.css e dist/wallet.js
```

## Carteira de autocustódia (Stellar + passkey)

Cada usuário pode criar uma **smart account** na Stellar, controlada por uma **passkey** (Face ID / digital) que fica só no aparelho dele.

| Parte | Onde |
|---|---|
| Tela da carteira (`#carteira`) | `src/ui.js` → `routes.carteira` |
| Ações (criar, depositar teste, enviar) | `src/events.js` → `wcreate`, `wdep`, `wsend` |
| SDK da carteira (smart-account-kit da OpenZeppelin/Stellar) | `src/wallet/index.js` → empacotado em `dist/wallet.js`, carregado só quando a tela abre |
| Configuração pública da rede | `api/config.mjs` |
| Relayer (paga as taxas da rede) | `api/relay.mjs` |
| Depósito PIX simulado (só testnet) | `api/faucet.mjs` |
| Conversão XLM/USDC/EURC → BRZ (só testnet) | `api/convert.mjs` + `convert()` em `src/wallet/index.js` |

Depósitos em XLM, USDC ou EURC são reconhecidos sozinhos (a tela da carteira confere os saldos a cada 15 s) e aparecem somados em reais. O botão **Converter** pede a passkey, envia o token para o tesouro e `/api/convert` confere a transação na rede antes de creditar o BRZ equivalente (cotação CoinGecko). Cada envio só pode ser convertido uma vez.

Fluxo: cadastro + KYC → criar passkey → deploy da smart account (taxa paga pelo relayer) → depósitos e envios em BRZ assinados com a passkey.

### Variáveis de ambiente (Vercel → Settings → Environment Variables)

| Variável | Obrigatória | Para quê |
|---|---|---|
| `TESTNET_ISSUER_SECRET` | Para o depósito de teste | Chave secreta (`S…`) de uma conta **de testnet** que emite o "BRZ de teste". Gere uma em lab.stellar.org. Nunca use uma chave de mainnet aqui. |
| `STELLAR_NETWORK` | Não | `testnet` (padrão) ou `mainnet` |
| `RELAYER_UPSTREAM_URL` | Em mainnet | URL do seu relayer (OpenZeppelin Relayer Channels). Na testnet usa o proxy público da Stellar. |
| `RELAYER_API_KEY` | Se o relayer exigir | Enviada como `Authorization: Bearer …`. Fica só no servidor. |
| `TOKEN_CONTRACT` | Em mainnet | Contrato do token (ex.: SAC do BRZ da Transfero). |
| `STELLAR_RPC_URL`, `ACCOUNT_WASM_HASH`, `WEBAUTHN_VERIFIER_ADDRESS` | Em mainnet | Endpoints e contratos da rede principal. |

### Antes de usar com dinheiro real

- O SDK `smart-account-kit` **não tem auditoria independente** (os contratos da OpenZeppelin têm auditoria própria, com escopo diferente). Comece com saldos baixos.
- A passkey fica presa ao domínio. Mova o app para o domínio definitivo **antes** de abrir para usuários, senão as carteiras criadas em `*.vercel.app` não abrem no domínio novo.
- `/api/faucet` só funciona na testnet. Em produção, quem envia BRZ para a carteira é o parceiro de PIX.
- Proteja `/api/relay` com login e limite por usuário antes da mainnet, para ninguém usar o seu relayer de graça.
