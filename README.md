# LuisGFR Dark

Tema oscuro y minimalista con acentos en cian, celeste e índigo, y cadenas en verde. Sin cursivas, para un código limpio y fácil de leer.

<!-- Agrega aquí una captura: ![Captura](images/screenshot.png) -->

## Instalación
1. Abre Extensiones (`Ctrl+Shift+X`) y busca **LuisGFR Dark**.
2. `Ctrl+K Ctrl+T` → selecciona **LuisGFR Dark**.
3. (Opcional) Activa los iconos: `Ctrl+Shift+P` → **Preferences: File Icon Theme** → **Symbols**.

## Fuente
La extensión configura **Departure Mono** como fuente por defecto del editor y la terminal, incluso si usas otro tema. La fuente viene incluida: si no la tienes, al activar el tema aparece un aviso para instalarla solo para tu usuario. Después cierra todas las ventanas de VS Code y vuelve a abrirlo.

Si elegiste *Ahora no*, puedes instalarla más tarde con `Ctrl+Shift+P` → **LuisGFR: Instalar Departure Mono**. Mientras no esté instalada, se usa Consolas.

Es una fuente pixelada: se ve más nítida en múltiplos de 11 px (`"editor.fontSize": 11` o `22`). Para usar otra, define `editor.fontFamily` y `terminal.integrated.fontFamily` en tu configuración.

## Iconos
Al instalar el tema se instala también **Symbols** de Miguel Solorio, un set de iconos minimalista. VS Code no lo activa por sí solo: elígelo en *Preferences → File Icon Theme* (paso 3).

## Transparencia real (opcional)
Un tema de color no puede hacer transparente la ventana. Para ese efecto instala **GlassIt-VSC** (Windows/Linux) junto con este tema.

## Licencia
MIT. La fuente [Departure Mono](https://departuremono.com), de Helena Zhang, se distribuye bajo la [SIL Open Font License 1.1](fonts/LICENSE.txt).
