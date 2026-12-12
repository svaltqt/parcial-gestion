# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es este repositorio

Un examen parcial de gestión de pruebas (QA). Tiene dos partes:

- **`bloque_1/`**: respuestas escritas en Markdown, en español. `bloque1.md` trata de los tipos de prueba y de leer fixtures de Playwright. `bloque2.md` contiene la historia **HU-07** de la tienda "Toolshop" (encontrar productos y gestionar el carrito): preguntas al Product Owner, casos de prueba CP-01 a CP-08 y la matriz de trazabilidad.
- **Proyecto Playwright + TypeScript** en la raíz, para automatizar esos casos de prueba.

Escribe en español todo el contenido dirigido al usuario: respuestas, nombres de casos y comentarios.

## Comandos

`package.json` no define scripts. Usa `npx` directamente:

```bash
cp .env.example .env                     # variables locales (.env está en .gitignore)
npm ci                                   # instalar dependencias
npx playwright install --with-deps chromium   # instalar el navegador
npx playwright test                      # todas las pruebas (solo hay proyecto chromium)
npx playwright test tests/carrito.spec.ts            # un archivo
npx playwright test -g "CP-03"                       # un test por nombre
npx playwright test --headed / --ui / --debug        # modo visual o depuración
npx playwright show-report                           # abrir el reporte HTML
```

En CI (`.github/workflows/playwright.yml`, push o PR a `main`/`master`) se ejecuta `npx playwright test` y se sube `playwright-report/` como artefacto. Con `CI` definido, `test.only` hace fallar la ejecución, se usan 2 reintentos y 1 solo worker.

## Arquitectura de las pruebas

Se sigue el patrón Page Object Model (POM) con fixtures propios:

- **`pages/`**: una clase por página de la aplicación. **Los selectores y las acciones (incluido `goto`) van solo aquí**: los specs nunca usan `page.goto`, `page.getBy*` ni `page.locator`, solo los locators y métodos de las clases. `BasePage` tiene lo común a todas las páginas: el menú, el ícono del carrito (`iconoCarrito`) y el mensaje emergente (`mensaje`, `role="alert"`). Cada clase nueva se expone como fixture en `sesion.fixture.ts`.
- **`data/`**: datos de prueba (productos, precios y textos esperados), así no se repiten en los specs.
- **`fixtures/`**: extiende `test` de `@playwright/test` con `test.extend` para inyectar los page objects y los datos (usuario, carrito) en cada test. Los specs deben importar `test` y `expect` desde aquí, no desde `@playwright/test`.
- **`tests/`**: los specs. Es el `testDir` de `playwright.config.ts`.

### Sitio bajo prueba: Toolshop **with-bugs**

Las pruebas del bloque 2 se ejecutan contra la versión con bugs intencionales: web `https://with-bugs.practicesoftwaretesting.com` y API `https://api-with-bugs.practicesoftwaretesting.com`. `playwright.config.ts` carga `.env` con `process.loadEnvFile` (Node 24, sin `dotenv`). Las variables son `BASE_URL`, `API_URL` y `QA_PASSWORD`; el código usa estos dos sitios por defecto, para CI. **No escribas credenciales en el código**: van en `.env`, y `.env.example` es la plantilla que sí se sube.

Diferencias con el sitio normal que afectan al código:

- **Rutas con `#`**: `/#/auth/login`, `/#/account`, etc. Un `page.goto('/auth/login')` deja la página en blanco.
- **Registro (`POST /users/register`)**: la dirección va plana (`address`, `city`, `state`, `country`, `postcode`) y `last_name` solo admite letras.
- **Abre los productos desde el listado** (`homePage.abrirProducto(nombre)`), no con `goto("/#/product/{id}")`: si se va directo de un producto a otro, solo cambia el `#` y la página sigue mostrando el anterior.
- **Después del login**, el menú del usuario muestra "User Data not found" y no tiene `data-test="nav-menu"`. Para confirmar la sesión, verifica la URL `#/account` y el título "My account".
- Los elementos usan `data-test`, por eso la config pone `testIdAttribute: 'data-test'` y se localizan con `getByTestId`.

Los fixtures están en dos archivos y `fixtures/index.ts` los exporta juntos:

- **`user`** (`usuario.fixture.ts`): registra un cliente nuevo con correo único por test. Esto evita que los tests en paralelo (`fullyParallel: true`) compartan una cuenta, como se explica en `bloque1.md`. Los usuarios no se borran al terminar, porque la API solo deja borrarlos a un admin. La contraseña sale de `QA_PASSWORD` y, si está vacía, se genera.
- **`sesion`** (`sesion.fixture.ts`, `auto: true`): extiende el de usuario e inicia sesión con `user` por el formulario (`LoginPage`) antes de cada test que importe desde `fixtures`. Para empezar sin sesión, usa `test.use({ autenticado: false })`.

Puntos a tener en cuenta, tomados de las respuestas del examen:

- `bloque2.md` se escribió con **supuestos del PO** (límite de 10, producto de $9.99, etc.) que el sitio real no cumple. Los tests automatizados deben usar los **valores reales** de la sección siguiente, no los de `bloque2.md`. Están centralizados en `data/productos.ts`.
- Nombra o etiqueta cada test con su ID (`CP-0X`) para mantener la trazabilidad con la matriz de `bloque2.md`.

## Validación de `bloque2.md` contra practicesoftwaretesting.com

Revisado el 2026-12-12 en el **sitio normal** (practicesoftwaretesting.com), antes de pasar a with-bugs. Sirve como **comportamiento esperado**: si with-bugs hace otra cosa, es un candidato a bug. Los selectores, IDs y rutas de with-bugs pueden ser distintos (por ejemplo, IDs numéricos y rutas con `#`), así que comprueba cada uno en with-bugs antes de usarlo. El sitio es un demo compartido y sus datos pueden cambiar.

Bugs ya vistos en with-bugs: la API de registro **devuelve el hash de la contraseña** en la respuesta; el menú del usuario dice "User Data not found"; y el menú de navegación muestra "UNDEFINED" y "Contakt", con el enlace "Home" apuntando a `#/contact`.

Casos automatizados en `tests/carrito.spec.ts`: **CP-03 y CP-06**. Usan `expect.soft` para que un fallo no corte el test y el reporte muestre todos los defectos. En with-bugs **fallan a propósito**, por dos bugs:
- **CP-03 / CA3**: al agregar al carrito aparece la alerta roja "Oeps, something went wrong." en lugar de "Product added to shopping cart.", aunque el producto sí se agrega.
- **CP-06 / CA5**: el subtotal de cada línea del carrito (`line-price`) muestra **$00.00**. El precio unitario y el total ($37.47) son correctos.

### Supuestos y datos de prueba

| `bloque2.md` dice | El sitio real | Qué usar en los tests |
|---|---|---|
| Cantidad válida de 1 a 10 | El campo `quantity` es `type="number"` con `min=1` y `max=99`. Al superar 99 se ajusta a 99 y aparece el toast "You can order at most 99 of this product." | Límite **99**. Valores límite: 98, 99 y 100. |
| Cantidad 0 o negativa: no se agrega o se corrige con un mensaje | 0 y -1 se corrigen a **1 sin mensaje** y el producto **sí se agrega**. 2.5 se trunca a 2. | El resultado esperado de CP-04 ("el ícono no cambia") no se cumple: el ícono sube 1. |
| Cantidad `abc` | El campo numérico no acepta texto: `fill('abc')` de Playwright lanza un error. | No se puede probar por la interfaz. Quítalo de CP-04 o pruébalo contra la API. |
| Precondición: cliente con sesión | Un **visitante sin sesión también puede agregar** al carrito. | El fixture `sesion` igual deja al cliente autenticado. Es una respuesta a la pregunta de CA2 para el PO. |
| Usuario `cliente@toolshop.com` | No existe. El fixture `user` crea un cliente nuevo por test. | El usuario del fixture `user`. |
| Producto B a $9.99 (CP-06, CP-08) | **No hay ningún producto de $9.99.** | Usa **Slip Joint Pliers ($9.17)**. CP-06: A×2 = $28.30, B×1 = $9.17, total **$37.47**. |
| Producto A: Combination Pliers a $14.15 | ✓ Existe y cuesta $14.15. | Sin cambios. CP-07: ×4 = $56.60. CP-08: total tras eliminar B = $28.30. |
| Ícono = suma de unidades | ✓ `cart-quantity` suma unidades (A×4 + B×1 = 5) y se actualiza sin recargar. Con el carrito vacío, **el ícono desaparece** (no muestra 0). | En CP-08, espera que el ícono no exista, no que muestre "0". |
| Total sin impuestos ni envío | ✓ `cart-total` es la suma de `line-price`, con 2 decimales, `$` y coma de miles (`$1,811.20`). | Sin cambios. |
| Mismo producto dos veces | Se suma en **una sola línea** (6 + 6 = 12). | CP-05: el caso 6 + 6 ya no sirve para el límite; usa, por ejemplo, 50 + 50. |
| Confirmación al agregar (CA3) | Toast "Product added to shopping cart." en `#toast-container`. | Texto exacto. |
| Eliminar (CA6) | Botón rojo `a.btn-danger` en la fila, **sin confirmación**. Toast "Product deleted.". Carrito vacío: "The cart is empty. Nothing to display." | Textos exactos. |
| Cambiar cantidad en el carrito | Sí se puede (`product-quantity`). Toast "Product quantity updated.". Recalcula la línea, el total y el ícono. 0 se corrige a 1 y más de 99 se ajusta a 99. | CP-07 se cumple. |

### Orden y filtro (CA1)

- **Opciones de `sort`**: `name,asc` "Name (A - Z)", `name,desc` "Name (Z - A)", `price,desc` "Price (High - Low)", `price,asc` "Price (Low - High)", `co2_rating,asc` y `co2_rating,desc`. Para CP-01: `selectOption('price,asc')`.
- El orden es del servidor y **se mantiene en la página 2** (p1 termina en $9.17, p2 empieza en $10.07). Hay 9 productos por página.
- **Filtro de precio**: es un slider `ngx-slider` de 0 a 200, que por defecto está en 1–100. Va en pasos de 1 y sin decimales, así que nunca habrá un producto que cueste "exactamente $10". **Solo filtra al arrastrar con el mouse** (`.ngx-slider-pointer-min` y `.ngx-slider-pointer-max`). Con el teclado el valor cambia pero la lista no se actualiza.
- Los límites del filtro son **inclusivos** según la API: `GET /products?between=price,14.15,20.33` devuelve los productos de 14.15 y de 20.33.
- En el catálogo hay productos basura `qa-…` sin stock (de $256 a $488) creados por otros usuarios del demo. Afectan el orden `price,desc` y por nombre: no asumas una lista fija.

### Posibles defectos encontrados

- **Se supera el máximo de 99 por línea**: una línea con 29 unidades a la que se le agregan 99 más queda en **128**, aunque el campo del carrito tiene `max=99`.
- Al cambiar la cantidad en el carrito a 100, el campo se ajusta a 99 pero **el ícono muestra 100**.
- Las cantidades 0 y negativas se agregan como 1 sin avisar al usuario.

### Selectores (`data-test`)

- **Login**: `email`, `password`, `login-submit`, `nav-menu` (nombre del usuario), `nav-sign-in`.
- **Catálogo**: `sort`, `product-name`, `product-price`. Paginación en `.pagination`.
- **Producto**: `unit-price`, `quantity`, `increase-quantity`, `decrease-quantity`, `add-to-cart`.
- **Navegación**: `nav-cart` y `cart-quantity` (el ícono).
- **Carrito** (`/checkout`): `product-title`, `product-quantity`, `product-price`, `line-price`, `cart-total`. El botón de eliminar no tiene `data-test` (`a.btn-danger`).