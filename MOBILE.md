> Guía vigente: [instalación local](docs/INSTALACION_LOCAL.md) y [estado](STATUS.md). No se continuará con alojamiento público. Este documento conserva instrucciones históricas.

# A temps · PMV Android i iPhone

## Actualització desembre de 2026

Ara el client inicia en mode real. Requereix Node 24.22.3+ i un backend accessible per obtenir dades. Configura `VITE_API_BASE_URL=https://el-teu-backend` abans de `npm run mobile:sync`. Una app instal·lada no pot consultar el servidor del PC amb `127.0.0.1`. No s'ha desplegat cap backend públic ni configurat cap certificat en aquesta entrega.

La ubicació es demana només a petició de l'usuari; s'han declarat els permisos Android/iOS. No hi ha seguiment en segon pla ni push. La prova física i la generació d'APK/IPA continuen pendents. Consulta `TECHNICAL_STATUS.md` i `docs/PLANNER.md`.

Les instruccions anteriors que segueixen sobre dades simulades i funcionament offline corresponen al mode **demostració `#demo`**. El mode real necessita connexió; les rutes desades són còpies d'una consulta amb data, no horaris actualitzats.

La mateixa aplicació React del PMV, empaquetada amb Capacitor 8.6. Manté les pantalles, el català, les rutes, els accessos, els diagrames i les incidències simulades. No incorpora serveis de producció ni funcions noves.

## Preparar els dos projectes

Cal Node.js 22 o superior amb npm. Des de la carpeta del projecte:

```sh
npm ci
npm test
npm run mobile:sync
```

`mobile:sync` comprova TypeScript, genera `dist` i copia el PMV i la configuració als projectes `android/` i `ios/`. Executa'l després de cada canvi abans de compilar o instal·lar. Els dos projectes ja estan creats: no cal executar `cap add` de nou.

L'aplicació instal·lada carrega els fitxers inclosos al paquet: **no necessita Vite, el PC encès ni connexió a Internet per utilitzar el PMV**. La preparació i compilació inicial sí que necessiten Internet per descarregar dependències. No hi ha cap `server.url` remot configurat.

## Android

1. Instal·la Android Studio 2025.2.1 o posterior amb el seu JDK i l'Android SDK 36 (SDK Manager). Accepta les llicències que indiqui l'instal·lador.
2. Executa `npm run mobile:sync` i `npm run android:open`.
3. Espera que Android Studio sincronitzi Gradle. Tria el JDK inclòs amb Android Studio si ho demana.
4. Connecta un Android amb la depuració USB activada i autoritza el PC, o crea un emulador. Prem **Run**.
5. Per compartir un paquet de prova, genera l'APK de **debug** des del menú Build. El resultat habitual és `android/app/build/outputs/apk/debug/app-debug.apk`. Es pot instal·lar al telèfon permetent la instal·lació des de la font utilitzada.

Amb l'entorn configurat també pots utilitzar `npm run android:run`. El projecte requereix Android 7/API 24 o superior. A les pantalles interiors, el botó/gest Atrás del sistema torna a la mateixa pantalla que el botó del PMV; a l'inici envia l'app al segon pla.

## iPhone

La compilació i instal·lació requereixen **un Mac amb Xcode 26 o posterior**. El projecte Xcode es pot preparar a Windows, però no generar-hi un IPA amb Xcode.

1. Copia el projecte al Mac, incloent-hi `ios/`, `android/`, `src/`, les configuracions i `package-lock.json`. No cal copiar `node_modules`, `.qa` ni `dist`.
2. Executa `npm ci`, `npm run mobile:sync` i `npm run ios:open`.
3. A Xcode, espera la resolució de Swift Package Manager. Selecciona un simulador d'iPhone i prem **Run**.
4. Per executar-lo en un iPhone físic, selecciona el dispositiu, configura el teu equip a **Signing & Capabilities** i segueix les indicacions de signatura, confiança i Developer Mode d'Apple. Si l'identificador `cat.atemps.pmv` no està disponible per al teu equip, caldrà escollir-ne un de propi abans de distribuir-lo.

El projecte requereix iOS 15 o superior. No s'ha configurat un compte Apple ni una distribució TestFlight/App Store. Un IPA no es comparteix com un APK: cal la signatura i un canal de distribució vàlid d'Apple.

## Prova d'acceptació en tots dos telèfons

1. Instal·la i obre A temps. Comprova que cap element queda tapat per la càmera o les barres del sistema, també en horitzontal.
2. Crea Castelldefels → Diagonal amb R2 Sud + L5.
3. Mantén l'app en primer pla durant 25 segons: apareix la incidència mock de +25 min.
4. Obre l'alerta, compara alternatives, consulta un recorregut i desplega els accessos i el diagrama. Tria una alternativa i comprova la confirmació.
5. Torna enrere amb els botons del PMV; a Android, repeteix amb el botó/gest del sistema. Comprova també que Atrás cancel·la l'edició sense desar canvis.
6. Tanca completament l'app i torna-la a obrir. Les rutes continuen desades; comença un nou cicle de simulació.
7. Activa el mode avió, tanca i reobre l'app: repeteix el flux. No ha de necessitar el servidor local ni cap API.

## Persistència i límits

Es manté el mateix emmagatzematge local del PMV, dins del WebView de cada instal·lació. Les rutes de la web del PC no es copien automàticament al telèfon ni se sincronitzen entre Android i iPhone. Desinstal·lar o esborrar les dades elimina les rutes.

Tots els horaris, incidències, alternatives, distàncies i accessos són **MOCK DATA**. No s'han afegit GPS, push, càlcul real de rutes, backend ni execució garantida en segon pla. Les proves del temporitzador s'han de fer amb l'app visible; el sistema pot suspendre-la quan es bloqueja el mòbil.

## Validació disponible

`npm test` comprova el catàleg, la simulació, la persistència i el comportament del controlador Atrás (inclosa la neteja de listeners). S'han superat 13 proves i el flux complet en navegador amb els fitxers de producció, a 320, 390 i 1280 píxels, sense errors de consola. S'ha comprovat que els dos projectes contenen els mateixos fitxers de producció i no apunten a cap servidor remot.

La compilació web i la sincronització dels paquets no substitueixen una compilació nativa ni una prova física. En aquest equip, `gradlew :app:assembleDebug` s'atura perquè no hi ha Java configurat; tampoc s'hi ha trobat l'Android SDK. No s'ha generat cap APK/IPA ni s'ha comprovat encara la primera instal·lació en Android/iPhone.

Referències oficials: [entorn de Capacitor](https://capacitorjs.com/docs/getting-started/environment-setup), [flux de desenvolupament](https://capacitorjs.com/docs/basics/workflow).
