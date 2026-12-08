// Molde do service worker do PetHabits web. `scripts/montar-pwa.mjs` troca os
// quatro marcadores abaixo e grava `dist/sw.js` a cada build; este arquivo não
// é publicado como está.
//
// why: o app só abria com rede, embora os dados já tenham cache e fila offline.
// O escopo é o mínimo pra abrir sem rede: a casca (HTML e bundle) e as fontes
// de ícone. Nada do Supabase passa por aqui.
//
// hazard: service worker que serve HTML velho prende o usuário num bundle
// antigo (ver `src/lib/versao.ts`, isso já custou uma tarde sem service worker
// nenhum). Por isso a navegação é rede primeiro, revalidando o HTML, e a casca
// guardada só responde quando a rede falha.

const VERSAO = "4bef675afe63";

// invariant: a casca offline e o bundle que ela aponta são do mesmo build. O
// HTML vai embutido aqui, em vez de ser buscado na instalação, pra não existir
// janela em que o sw.js novo guarde um index.html de outro deploy.
const CASCA_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <meta httpEquiv=\"X-UA-Compatible\" content=\"IE=edge\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1, shrink-to-fit=no\" />\n    <title>PetHabits</title>\n    <!-- The `react-native-web` recommended style reset: https://necolas.github.io/react-native-web/docs/setup/#root-element -->\n    <style id=\"expo-reset\">\n      /* These styles make the body full-height */\n      html,\n      body {\n        height: 100%;\n      }\n      /* These styles disable body scrolling if you are using <ScrollView> */\n      body {\n        overflow: hidden;\n      }\n      /* These styles make the root element full-height */\n      #root {\n        display: flex;\n        height: 100%;\n        flex: 1;\n      }\n    </style>\n  <link rel=\"icon\" href=\"/favicon.ico\" /><!-- pwa -->\n<link rel=\"manifest\" href=\"/manifest.webmanifest\" />\n<meta name=\"theme-color\" content=\"#286047\" />\n<link rel=\"apple-touch-icon\" href=\"/icones/apple-touch-icon.png\" />\n<script>\n  if (\"serviceWorker\" in navigator) {\n    window.addEventListener(\"load\", function () {\n      navigator.serviceWorker\n        .register(\"/sw.js\")\n        .then(function () {\n          return navigator.serviceWorker.ready;\n        })\n        .then(function (registro) {\n          // why: na primeira visita a página pede a fonte de ícones antes de o\n          // service worker assumir, então ele nunca vê esse pedido e o app\n          // abriria offline com quadradinhos no lugar dos ícones. A página\n          // avisa cada arquivo de /assets/ quando ele termina de baixar; o\n          // observer (e não uma leitura única) porque a fonte tem 1,3 MB e em\n          // rede móvel termina bem depois de o service worker ficar pronto.\n          if (!(\"PerformanceObserver\" in window)) return;\n          new PerformanceObserver(function (lista) {\n            var urls = lista\n              .getEntries()\n              .map(function (e) {\n                return e.name;\n              })\n              .filter(function (nome) {\n                return nome.indexOf(location.origin + \"/assets/\") === 0;\n              });\n            if (urls.length && registro.active) {\n              registro.active.postMessage({ tipo: \"guardar-assets\", urls: urls });\n            }\n          }).observe({ type: \"resource\", buffered: true });\n        })\n        .catch(function () {});\n    });\n  }\n</script>\n<!-- /pwa -->\n</head>\n\n  <body>\n    <!-- Use static rendering with Expo Router to support running without JavaScript. -->\n    <noscript>\n      You need to enable JavaScript to run this app.\n    </noscript>\n    <!-- The root element for your Expo app. -->\n    <div id=\"root\"></div>\n  <script src=\"/_expo/static/js/web/index-55eb0e599085878af91ab087de193ada.js\" defer></script>\n</body>\n</html>\n";
const PRECACHE = ["/_expo/static/js/web/index-55eb0e599085878af91ab087de193ada.js"];
const ASSETS = ["/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/AntDesign.3f78af31cca60105799838a1a7a59fbd.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Entypo.31b5ffea3daddc69dd01a1f3d6cf63c5.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/EvilIcons.140c53a7643ea949007aa9a282153849.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Feather.ca4b48e04dc1ce10bfbddb262c8b835f.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome.b06871f281fee6b241d60582ae9369b9.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Brands.3b89dd103490708d19a95adcae52210e.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Regular.1f77739ca9ff2188b539c36f30ffa2be.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Solid.605ed7926cf39a2ad5ec2d1f9d391d3d.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Brands.56c8d80832e37783f12c05db7c8849e2.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Regular.370dd5af19f8364907b6e2c41f45dbbf.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Solid.adec7d6f310bc577f05e8fe06a5daccf.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Fontisto.b49ae8ab2dbccb02c4d11caaacf09eab.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Foundation.e20945d7c929279ef7a6f1db184a4470.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.b4eb097d35f44ed943676fd56f6bdc51.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.6e435534bd35da5fef04168860a9b8fa.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.4e85bc9ebe07e0340c9c4fc2f6c38908.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Octicons.871378c6eab492a3e689a9385dc45a12.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/SimpleLineIcons.d2285965fe34b05465047401b8595dd0.ttf","/assets/node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Zocial.1681f34aaca71b8dfb70756bca331eb2.ttf"];

const PREFIXO = "pethabits-";
const CACHE_CASCA = `${PREFIXO}casca-${VERSAO}`;
// why: arquivo de `/assets/` tem hash no nome e quase nunca muda; fora do cache
// versionado ele não é baixado de novo a cada deploy.
const CACHE_ASSETS = `${PREFIXO}assets`;

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE_CASCA)
      .then((cache) => cache.addAll(PRECACHE))
      // why: o app é um bundle só, sem pedaços carregados depois; trocar de
      // service worker com a página aberta não deixa nada pela metade.
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    (async () => {
      for (const nome of await caches.keys()) {
        if (nome.startsWith(PREFIXO) && nome !== CACHE_CASCA && nome !== CACHE_ASSETS) {
          await caches.delete(nome);
        }
      }
      const assets = await caches.open(CACHE_ASSETS);
      for (const pedido of await assets.keys()) {
        if (!ehAssetDoBuild(pedido.url)) await assets.delete(pedido);
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== self.location.origin) return;

  if (pedido.mode === "navigate") {
    // why: só a raiz é o app (as rotas e os links públicos são query string em
    // `/`). `privacidade.html` é outra página e segue direto pra rede.
    if (url.pathname !== "/" && url.pathname !== "/index.html") return;
    // hazard: sem `no-cache` o Pages (max-age=600) devolve o index.html antigo
    // do cache HTTP por dez minutos depois de um deploy. Nesse intervalo o
    // service worker novo já apagou o bundle antigo do cache, o Pages também
    // não o tem mais, e o app abria em branco com rede. Reproduzido na revisão
    // de 08/12/2026.
    evento.respondWith(
      fetch(pedido, { cache: "no-cache" }).then(
        // why: 404 ou 5xx na raiz é o Pages fora do ar ou sem o domínio; quem
        // já tem a casca continua abrindo o app.
        (resposta) => (resposta.status >= 400 ? casca() : resposta),
        () => casca(),
      ),
    );
    return;
  }

  // hazard: `versao.ts` busca `/` com `fetch` pra saber se há build novo. Esse
  // pedido não é navegação e precisa chegar na rede; por isso só `/_expo/` e
  // `/assets/` são respondidos do cache.
  if (url.pathname.startsWith("/_expo/") || url.pathname.startsWith("/assets/")) {
    evento.respondWith(estatico(pedido));
  }
});

self.addEventListener("message", (evento) => {
  const dados = evento.data;
  if (!dados || dados.tipo !== "guardar-assets" || !Array.isArray(dados.urls)) return;
  evento.waitUntil(guardarAssets(dados.urls));
});

function casca() {
  return new Response(CASCA_HTML, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}

function ehAssetDoBuild(endereco) {
  const url = new URL(endereco, self.location.origin);
  return url.origin === self.location.origin && ASSETS.includes(decodeURIComponent(url.pathname));
}

async function estatico(pedido) {
  const guardado = await caches.match(pedido, { ignoreVary: true });
  if (guardado) return guardado;
  const resposta = await fetch(pedido);
  if (resposta.ok && ehAssetDoBuild(pedido.url)) {
    const assets = await caches.open(CACHE_ASSETS);
    // why: cota cheia ou cache indisponível não pode virar erro de rede pra
    // página, que já tem a resposta em mãos.
    await assets.put(pedido, resposta.clone()).catch(() => {});
  }
  return resposta;
}

async function guardarAssets(urls) {
  const assets = await caches.open(CACHE_ASSETS);
  for (const endereco of urls) {
    if (typeof endereco !== "string" || !ehAssetDoBuild(endereco)) continue;
    if (await assets.match(endereco, { ignoreVary: true })) continue;
    // why: a página só avisa o que já carregou; falhar aqui (offline, por
    // exemplo) não pode derrubar os outros itens da lista.
    await assets.add(endereco).catch(() => {});
  }
}
