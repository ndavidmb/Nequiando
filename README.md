# Nequiando

Ionic 9 + Angular 22 (standalone) + Tailwind CSS v4 + Cordova.

## Desarrollo

```bash
npm install
npm start            # ng serve -> http://localhost:4200
```

## Cordova

Se usa el CLI local (`npx`); no hace falta instalar nada global.

```bash
npx ionic cordova platform add android     # o ios
npx ionic cordova run android -l           # live reload en dispositivo
npx ionic cordova build android --prod
npx ionic cordova plugin add <plugin>
```

- Configuración nativa: `config.xml` (cambia `widget id` y `name`).
- Iconos/splash: `resources/`.
- La salida web se genera en `www/`.

## Tailwind

- Entrada: `src/tailwind.css` (sin preflight para no chocar con los estilos base de Ionic).
- PostCSS: `.postcssrc.json`.
- La variante `dark:` sigue el modo oscuro del sistema, igual que Ionic.
