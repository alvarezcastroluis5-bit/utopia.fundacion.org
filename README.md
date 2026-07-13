# Sorteos Utopía

Prototipo web de sorteos solidarios para Fundación Utopía, listo para publicar en GitHub Pages.

## Funciones incluidas

- Diseño adaptable a celular y computadora.
- Números que giran continuamente en la portada.
- Cuenta regresiva automática.
- Indicadores de números totales, vendidos y disponibles.
- Selector paginado de números.
- Selección aleatoria de 5 números.
- Registro de participantes.
- Código único de participación.
- Panel administrativo de demostración.
- Aprobación, rechazo y cambio a pendiente.
- Exportación CSV.
- Selección aleatoria del ganador entre participaciones aprobadas.
- Configuración del sorteo desde el panel.

## Archivos

- `index.html`: página pública.
- `styles.css`: diseño general.
- `app.js`: animaciones, cuenta regresiva y participación.
- `admin.html`: panel administrativo.
- `admin.css`: diseño del panel.
- `admin.js`: configuración, validación y sorteo.
- `assets/logo-utopia.png`: logo oficial suministrado.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube todos los archivos manteniendo la carpeta `assets`.
3. Abre **Settings** del repositorio.
4. Entra a **Pages**.
5. En **Build and deployment**, selecciona:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
6. Guarda y espera a que GitHub muestre la dirección pública.

## Panel administrativo

Abre:

```text
https://TU-USUARIO.github.io/TU-REPOSITORIO/admin.html
```

## Importante para producción

Esta entrega es un MVP estático. Los datos se almacenan en `localStorage`, por lo que solo existen en el navegador donde se registran.

Para una plataforma pública real se debe conectar a:

- Base de datos compartida: Supabase, Firebase o un servidor propio.
- Inicio de sesión y permisos.
- Almacenamiento de comprobantes.
- Validación segura de pagos.
- Registro de auditoría.
- Protección contra participaciones duplicadas.
- Sorteo verificable desde el servidor.

No utilices la versión local como sistema definitivo para manejar dinero real sin implementar esos componentes.
