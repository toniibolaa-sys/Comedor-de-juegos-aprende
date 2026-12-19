# Comedor de Juegos: app para Android y iPhone

El juego está en `juego/`. Funciona sin internet, no lleva anuncios, no abre otras webs y guarda el progreso solo en el móvil.

## Conseguir el APK de Android sin instalar nada
1. Crea un repositorio en GitHub y sube todo el contenido de esta carpeta (incluida `.github`).
2. En la pestaña **Actions**, abre "App Android (APK)" y pulsa **Run workflow**.
3. Al terminar, descarga `comedor-de-juegos-apk`. Ese APK es de prueba: sirve para instalarlo en tu móvil, no para Google Play.

## En un ordenador
Necesitas Node 24 o posterior.

    npm ci
    npm run sync
    npx cap open android     # Android Studio
    npx cap open ios         # Xcode, solo en Mac

## Google Play
En Android Studio: Build > Generate Signed App Bundle. Crea una clave y guárdala bien: sin ella no podrás actualizar la app con normalidad. Sube el archivo `.aab` a Play Console. Público objetivo: 5 años o menos.

## App Store
En Xcode: elige tu equipo en Signing & Capabilities y después Product > Archive > Distribute App. Categoría Niños, 5 años o menos.

## Antes de publicar por primera vez
- Nombre: `appName` en `capacitor.config.json`. Identificador: `com.comedordejuegos.app`. Tras publicar, el identificador ya no se puede cambiar.
- Publica una política de privacidad en una web con tus datos. Hay un borrador en `PRIVACIDAD.md`.

## Añadir un capítulo
Pon el vídeo en `juego/`, añade una línea en la lista `FIX` de `juego/index.html`, sube el número de versión y publica la actualización.
