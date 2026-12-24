import { CONFIG, VERSAO } from './firebase-config.js';
/**
 * Único ficheiro que fala com o Firebase. O SDK só é pedido em `prepara`, para nenhum jogo esperar por ele.
 * Usa o Firestore «lite»: sem rede dá logo erro, e a fila guarda o que falta (o completo ficaria à espera).
 */
const CODIGOS = {
  'auth/popup-closed-by-user': 'cancelado',
  'auth/cancelled-popup-request': 'cancelado',
  'auth/popup-blocked': 'bloqueado',
  'auth/network-request-failed': 'sem-rede',
  'auth/admin-restricted-operation': 'sem-autorizacao',
  'auth/user-token-expired': 'sem-sessao',
  'auth/invalid-user-token': 'sem-sessao',
  'auth/user-disabled': 'sem-sessao',
  'auth/user-not-found': 'sem-sessao',
  unavailable: 'sem-rede',
  unknown: 'sem-rede', // é o que o Firestore «lite» diz quando o pedido não chega a sair
  'resource-exhausted': 'sem-rede',
  'deadline-exceeded': 'sem-rede',
  unauthenticated: 'sem-sessao',
  'permission-denied': 'recusada',
};
const NOSSOS = new Set([...Object.values(CODIGOS), 'outro']);
/** Traduz um erro do Firebase para os nossos códigos. */
export const codigo = (e) => (NOSSOS.has(e?.code) ? e.code : (CODIGOS[e?.code] ?? 'outro'));
const erro = (code) => Object.assign(new Error(code), { code });
const traduz = async (f) => {
  try {
    return await f();
  } catch (e) {
    throw erro(codigo(e));
  }
};

let A, F, auth, db, pronto;
const carrega = async () => {
  const de = (x) => import(`https://www.gstatic.com/firebasejs/${VERSAO}/firebase-${x}.js`);
  let app;
  try {
    [app, A, F] = await Promise.all([de('app'), de('auth'), de('firestore-lite')]);
  } catch {
    throw erro('sem-rede');
  }
  const a = app.getApps()[0] ?? app.initializeApp(CONFIG);
  auth = A.getAuth(a);
  auth.languageCode = 'pt';
  // os avisos do SDK trazem o email no caminho do documento: não vão para a consola
  F.setLogLevel('silent');
  db = F.getFirestore(a);
  await auth.authStateReady();
};
/** Carrega o SDK e espera pela sessão guardada. Se falhar, a chamada seguinte volta a tentar. */
export const prepara = () =>
  (pronto ??= traduz(carrega).catch((e) => {
    pronto = null;
    throw e;
  }));
export const sessao = () => auth?.currentUser?.uid ?? null;
const comSessao = async () => {
  await prepara();
  if (!sessao()) throw erro('sem-sessao');
};

/** Abre a janela da Google e confirma que a conta está autorizada. Chamar `prepara` antes, para a janela não ser bloqueada. */
export const entra = () =>
  traduz(async () => {
    await prepara();
    const google = new A.GoogleAuthProvider();
    google.setCustomParameters({ prompt: 'select_account' });
    const cred = await A.signInWithPopup(auth, google);
    let d;
    try {
      d = (await F.getDoc(F.doc(db, 'autorizados', cred.user.email.toLowerCase()))).data();
      if (!d?.familia || !['crianca', 'pai'].includes(d.papel)) throw erro('sem-autorizacao');
    } catch (e) {
      const c = codigo(e) == 'recusada' ? 'sem-autorizacao' : codigo(e);
      // uma conta que não é da família não fica guardada no projeto
      if (c == 'sem-autorizacao' && A.getAdditionalUserInfo(cred)?.isNewUser) await cred.user.delete().catch(() => {});
      await A.signOut(auth).catch(() => {});
      throw erro(c);
    }
    return { uid: cred.user.uid, familia: d.familia, papel: d.papel };
  });
export const sai = () =>
  traduz(async () => {
    await prepara();
    await A.signOut(auth);
  });

/** Texto igual para conteúdo igual: o Firestore não garante a ordem dos campos. */
const texto = (x) =>
  JSON.stringify(x, (_, v) =>
    v && typeof v == 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
/** Lê, deixa `f` juntar e grava só se mudou. `f` pode ser chamada mais de uma vez: não deve ter efeitos. */
export const trocaProgresso = (familia, modulo, f) =>
  traduz(async () => {
    await comSessao();
    const ref = F.doc(db, 'familias', familia, 'estado', modulo);
    return F.runTransaction(db, async (t) => {
      const lido = await t.get(ref).catch((e) => {
        // sem rede, o SDK insistiria uns 10 segundos: com um erro nosso desiste logo
        throw codigo(e) == 'sem-rede' ? erro('sem-rede') : e;
      });
      const d = lido.data(),
        antes = { progresso: d?.progresso ?? null, apagadoEm: d?.apagadoEm ?? 0 };
      const progresso = f(antes);
      if (texto(progresso) != texto(antes.progresso)) t.set(ref, { progresso, apagadoEm: antes.apagadoEm });
      return { progresso, apagadoEm: antes.apagadoEm };
    });
  });
export const enviaRegisto = (familia, id, registo) =>
  traduz(async () => {
    await comSessao();
    await F.setDoc(F.doc(db, 'familias', familia, 'registos', id), registo);
  });

/* Só para a conta do pai: as regras recusam estas leituras à criança. */
const registos = (familia) => F.collection(db, 'familias', familia, 'registos');
const estados = (familia) => F.collection(db, 'familias', familia, 'estado');
/** Registos de um dia em diante, ou todos se `desde` for vazio. */
export const leRegistos = (familia, desde = '') =>
  traduz(async () => {
    await comSessao();
    return (await F.getDocs(F.query(registos(familia), F.where('dia', '>=', desde)))).docs.map((d) => d.data());
  });
/** Dia do registo mais antigo, ou `null`. */
export const primeiroDia = (familia) =>
  traduz(async () => {
    await comSessao();
    return (await F.getDocs(F.query(registos(familia), F.orderBy('dia'), F.limit(1)))).docs[0]?.data().dia ?? null;
  });
export const leProgresso = (familia, modulo) =>
  traduz(async () => {
    await comSessao();
    return (await F.getDoc(F.doc(estados(familia), modulo))).data()?.progresso ?? null;
  });
/** Tudo o que há na conta da família, para descarregar. */
export const leTudo = (familia) =>
  traduz(async () => {
    await comSessao();
    const [e, r] = await Promise.all([F.getDocs(estados(familia)), F.getDocs(registos(familia))]);
    return {
      estado: Object.fromEntries(e.docs.map((d) => [d.id, d.data()])),
      registos: r.docs.map((d) => ({ id: d.id, ...d.data() })),
    };
  });
/**
 * Apaga tudo o que há na conta. `vazios` traz o progresso limpo de cada módulo.
 * A hora da limpeza grava-se primeiro: se falhar a meio, os aparelhos já não voltam a enviar o antigo e pode repetir-se.
 */
export const apagaTudo = (familia, vazios, agora) =>
  traduz(async () => {
    await comSessao();
    for (const [modulo, progresso] of Object.entries(vazios))
      await F.setDoc(F.doc(estados(familia), modulo), { progresso, apagadoEm: agora });
    // um aparelho pode estar a enviar séries antigas neste momento: volta a ver se chegou alguma
    for (let volta = 0; volta < 3; volta++) {
      const docs = (await F.getDocs(registos(familia))).docs.filter((d) => !volta || d.data().inicio < agora);
      if (!docs.length) return;
      for (let i = 0; i < docs.length; i += 400) {
        const lote = F.writeBatch(db);
        for (const d of docs.slice(i, i + 400)) lote.delete(d.ref);
        await lote.commit();
      }
    }
  });
