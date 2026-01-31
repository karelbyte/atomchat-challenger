
## Lo que hay en el repo

- **front**: Aplicación Angular 19 con Tailwind. Página de login  y página de tareas 
- **back**: API en Express + TypeScript, pensada para correr en Firebase Cloud Functions, con Firestore para usuarios y tareas.

## Requisitos

- Node 18 (para el back).
- Cuenta de Google y proyecto en Firebase
- Firebase CLI instalado: `npm install -g firebase-tools`. Luego `firebase login` y en la raíz del repo `firebase use <tu-project-id>`.
- Para el back: secreto JWT. En local crea `back/.env` con `JWT_SECRET=tu-secreto` (hay un `back/.env.example` de referencia). El back usa `dotenv` y carga `.env` al arrancar. En producción (Firebase) configura la variable en Functions.

## Cómo correrlo en local

Se usa el emulador de Firebase para no tocar Firestore real. Así no hace falta activar la API de Firestore en la nube para desarrollar.

1. **Back (Functions + Firestore emulados)**

   Desde la raíz del proyecto:

   ```bash
   npm run emulate
   ```

   Eso compila el back y arranca los emuladores de Firestore y Functions. La API queda en `http://127.0.0.1:5001/<tu-project-id>/us-central1/api`. La UI de los emuladores en `http://127.0.0.1:4000`.

   Si quieres hacerlo a mano:

   ```bash
   cd back
   npm install
   npm run build
   cd ..
   firebase emulators:start --only firestore,functions
   ```

2. **Front**

   En `front/src/environments/environment.ts` (y `environment.development.ts` si lo usas) la URL del API debe apuntar al emulador, por ejemplo:

   `http://127.0.0.1:5001/<tu-project-id>/us-central1/api`

   Luego:

   ```bash
   cd front
   npm install
   npm start
   ```

   La app se abre en `http://localhost:4200`.

## Despliegue

**1. Back (Functions)**

Desde la raíz:

```bash
cd back
npm run build
cd ..
firebase deploy --only functions
```

Al terminar, la consola muestra la URL de la función, por ejemplo:

`https://us-central1-<tu-project-id>.cloudfunctions.net/api`

**2. URL del back en el front**

Pon esa URL en `front/src/environments/environment.prod.ts` en `apiUrl` (ya está el formato; cambia `atomchall-ce20b` por tu project ID si es otro). Ese archivo se usa cuando haces `ng build` en modo producción.

**3. Front (Firebase Hosting)**

Desde la raíz:

```bash
cd front
npm install
npm run build
cd ..
firebase deploy --only hosting
```

El build deja los archivos en `front/dist/front/browser`. Firebase Hosting está configurado en `firebase.json` para servir esa carpeta. La URL del sitio será `https://<tu-project-id>.web.app` (o el dominio que tengas en Hosting).

**Desplegar todo a la vez**

```bash
cd front && npm run build && cd ..
firebase deploy
```

Despliega Functions, Firestore rules/indexes y Hosting. Antes de eso, asegúrate de que `environment.prod.ts` tenga la URL correcta del back.


## API del back

- `GET /users?email=...` 
- `POST /users`
- `GET /tasks`
- `POST /tasks` 
- `PUT /tasks/:id`
- `DELETE /tasks/:id`

