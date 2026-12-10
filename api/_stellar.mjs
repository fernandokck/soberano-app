// Operações do emissor de teste (testnet): criar a conta, aceitar USDC/EURC, publicar o BRZ e emitir BRZ.
import { rpc, Contract, TransactionBuilder, Operation, Address, Asset, Keypair, nativeToScVal, xdr, BASE_FEE } from '@stellar/stellar-sdk';
import { depositAssets } from './_config.mjs';

export async function submit(server, net, signer, ops, soroban = false) {
  const account = await server.getAccount(signer.publicKey());
  const b = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: net.networkPassphrase });
  for (const op of [].concat(ops)) b.addOperation(op);
  const tx = b.setTimeout(60).build();
  const ready = soroban ? await server.prepareTransaction(tx) : tx;
  ready.sign(signer);
  const sent = await server.sendTransaction(ready);
  if (sent.status === 'ERROR') throw new Error('Envio recusado pela rede');
  const done = await server.pollTransaction(sent.hash, { attempts: 20 });
  if (done.status !== 'SUCCESS') throw new Error('Transação falhou: ' + done.status);
  return sent.hash;
}

async function exists(server, key) {
  const r = await server.getLedgerEntries(key);
  return !!(r.entries && r.entries.length);
}

// Conta do emissor com XLM (Friendbot) e linhas de confiança para receber USDC e EURC.
export async function ensureIssuer(server, net, issuer) {
  try { await server.getAccount(issuer.publicKey()); }
  catch (e) { await server.fundAddress(issuer.publicKey()); }
  const missing = [];
  for (const a of depositAssets(net)) {
    if (a.asset.isNative()) continue;
    const key = xdr.LedgerKey.trustline(new xdr.LedgerKeyTrustLine({
      accountId: Keypair.fromPublicKey(issuer.publicKey()).xdrAccountId(),
      asset: a.asset.toTrustLineXDRObject()
    }));
    if (!(await exists(server, key))) missing.push(Operation.changeTrust({ asset: a.asset }));
  }
  if (missing.length) await submit(server, net, issuer, missing);
}

export async function ensureTokenContract(server, net, issuer, tk) {
  try {
    await server.getContractData(tk.contract, xdr.ScVal.scvLedgerKeyContractInstance(), rpc.Durability.Persistent);
  } catch (e) {
    await submit(server, net, issuer, Operation.createStellarAssetContract({ asset: new Asset(tk.code, issuer.publicKey()) }), true);
  }
}

// units: quantidade com 7 casas decimais (BigInt)
export function mint(server, net, issuer, tk, to, units) {
  const op = new Contract(tk.contract).call('mint', new Address(to).toScVal(), nativeToScVal(units, { type: 'i128' }));
  return submit(server, net, issuer, op, true);
}

// Devolve um token do tesouro para a carteira (units: BigInt com 7 casas decimais).
export function refund(server, net, issuer, tokenContract, to, units) {
  const op = new Contract(tokenContract).call('transfer', new Address(issuer.publicKey()).toScVal(), new Address(to).toScVal(), nativeToScVal(units, { type: 'i128' }));
  return submit(server, net, issuer, op, true);
}

function dataKey(issuer, name) {
  return xdr.LedgerKey.data(new xdr.LedgerKeyData({
    accountId: Keypair.fromPublicKey(issuer.publicKey()).xdrAccountId(),
    dataName: name
  }));
}

// Já processamos este envio (convertido ou devolvido)?
export function isClaimed(server, issuer, hashHex) {
  return exists(server, dataKey(issuer, hashHex.toLowerCase().slice(0, 64)));
}

// Marca um hash como já usado gravando um dado na conta do emissor. Devolve false se já estava marcado.
export async function claimOnce(server, net, issuer, hashHex) {
  const name = hashHex.toLowerCase().slice(0, 64);
  if (await exists(server, dataKey(issuer, name))) return false;
  await submit(server, net, issuer, Operation.manageData({ name, value: '1' }));
  return true;
}

// Desfaz a marca quando a conversão/devolução falhou, para poder tentar de novo.
export async function unclaim(server, net, issuer, hashHex) {
  try { await submit(server, net, issuer, Operation.manageData({ name: hashHex.toLowerCase().slice(0, 64), value: null })); } catch (e) {}
}
