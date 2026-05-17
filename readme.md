# Pluviometría PWA

Aplicación web progresiva (PWA) para el registro diario de lluvias.

## Cómo instalar en Android

Para poder instalar esta aplicación en tu móvil, primero necesitas que los archivos estén alojados en un servidor web seguro (HTTPS).

### Paso 1: Publicar la web
La forma más sencilla si tienes los archivos es usar **Netlify Drop** o **GitHub Pages**.

**Opción recomendada (Netlify Drop):**
1. Entra en [app.netlify.com/drop](https://app.netlify.com/drop).
2. Arrastra la carpeta `pluviometria_app` completa al recuadro.
3. Espera unos segundos y te dará una URL (ej: `https://nombre-aleatorio.netlify.app`).

### Paso 2: Instalar en el móvil
1. Abre la URL que has obtenido en el navegador **Chrome** de tu Android.
2. Debería aparecerte un aviso abajo para "Añadir a pantalla de inicio" o "Instalar Pluviometría".
3. Si no aparece, pulsa en los 3 puntos del menú (arriba a la derecha) y busca la opción **"Instalar aplicación"** o **"Añadir a pantalla de inicio"**.
4. Confirma la instalación.

¡Listo! Ahora tendrás el icono de la app en tu menú de aplicaciones y funcionará como una app nativa (incluso sin internet).

## Cómo instalar en iOS (iPhone)
1. Abre la URL en **Safari**.
2. Pulsa el botón **Compartir** (cuadrado con flecha hacia arriba).
3. Busca y pulsa en **"Añadir a la pantalla de inicio"**.

## Solución de problemas

### Me pide contraseña al entrar
Esta aplicación **NO tiene contraseña**. Si al entrar en la URL te pide un usuario y contraseña, es porque **Netlify** (el servidor) ha activado la protección por defecto.

Para solucionarlo:
1. Entra en tu panel de Netlify.
2. Ve a **Site Settings** > **Access control**.
3. Busca la sección **Site protection** y asegúrate de que esté desactivada o que no haya ninguna contraseña establecida.

