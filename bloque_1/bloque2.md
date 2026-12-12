# HU-07: Encontrar productos y gestionar el carrito

# Tarea 1: Preguntas al Product Owner

| CA | Qué no está claro | Preguntas al PO |
|---|---|---|
| **1. Ordenar y filtrar** | No dice por qué campos ni cómo se filtra | ¿Se puede ordenar por precio y por nombre, de forma ascendente y descendente? ¿El filtro de precio es un rango (mínimo y máximo) o rangos fijos? ¿Cuáles son los límites del filtro? ¿Se puede combinar con categorías o marcas? ¿Se conserva al cambiar de página? |
| **2. Elegir cantidad** | No define valores válidos ni quién puede comprar | ¿Cuál es la cantidad mínima: 1? ¿Qué debe pasar con 0, negativos, decimales o texto? La historia dice "cliente registrado": ¿un visitante sin sesión puede agregar al carrito? |
| **3. Confirmar la acción** | No dice cómo se confirma | ¿Es un mensaje emergente (toast), una ventana o una redirección al carrito? ¿Qué texto muestra y cuánto tiempo dura? |
| **4. Ícono del carrito** | "Refleja" es ambiguo | ¿Muestra la cantidad de productos distintos o la suma de unidades? (3 martillos, ¿es 1 o 3?) ¿Se actualiza sin recargar la página? |
| **5. Precio y total** | No define cómo se calcula | ¿Se muestra el precio unitario y también el subtotal por línea? ¿El total incluye impuestos, envío o descuentos? ¿Con cuántos decimales y en qué moneda? |
| **6. Eliminar** | No dice si pide confirmación | ¿Se pide confirmación antes de eliminar? ¿Se puede deshacer? ¿Qué se muestra cuando el carrito queda vacío? |
| **7. Límite de cantidad** | "Límite razonable" no es medible: **es el criterio más ambiguo** | ¿Cuál es el número exacto? ¿Es un límite fijo o depende del stock? ¿Qué pasa si se supera: se bloquea el campo, sale un mensaje o se ajusta al máximo? ¿Aplica igual en la página del producto y en el carrito? |
| **Historia en general** | Menciona "cambiar cantidades", pero ningún criterio lo cubre | ¿Se puede cambiar la cantidad desde el carrito? ¿Si agrego el mismo producto dos veces se suman las cantidades o aparece otra línea? ¿El carrito se conserva al cerrar sesión? |

**Por qué importa:** un criterio de aceptación debe ser **verificable**. "Límite razonable" o "refleja los productos" no permiten decidir si una prueba pasa o falla, así que no se pueden diseñar casos precisos hasta aclararlos.

---

# Tarea 2: Casos de prueba

## Supuestos (pendientes de confirmar con el Product Owner)

- La cantidad válida por producto es de **1 a 10**.
- El ícono del carrito muestra la **suma de unidades**.
- El total es la suma de precio × cantidad, **sin impuestos ni envío**.

Cuando el PO confirme estos valores, se ajustan los datos de prueba.

**Precondición común a todos los casos:** el usuario `cliente@toolshop.com` está registrado y tiene sesión iniciada, y el carrito está vacío al empezar cada caso.

---

## CP-01: Ordenar productos por precio de menor a mayor

| Campo | Detalle |
|---|---|
| **ID** | CP-01 |
| **Criterio** | CA1 |
| **Tipo** | Positivo |
| **Precondiciones** | Precondición común. El catálogo tiene al menos 5 productos con precios distintos. |
| **Datos de prueba** | Opción de orden "Precio (bajo – alto)" |

**Pasos**
1. Ir a la página de inicio (listado de productos).
2. En "Ordenar", elegir "Precio (bajo – alto)".

**Resultado esperado**
- Los productos aparecen ordenados por precio de menor a mayor, sin saltos.
- El orden se mantiene al pasar a la página 2.

---

## CP-02: Filtrar productos por rango de precio

| Campo | Detalle |
|---|---|
| **ID** | CP-02 |
| **Criterio** | CA1 |
| **Tipo** | Positivo y valores límite |
| **Precondiciones** | Precondición común. |
| **Datos de prueba** | Rango de $10 a $50 |

**Pasos**
1. En el filtro de precio, fijar el mínimo en 10 y el máximo en 50.
2. Revisar los productos listados.

**Resultado esperado**
- Solo aparecen productos con precio entre $10 y $50, **incluidos** los que cuestan exactamente $10 o $50.
- No aparece ningún producto fuera del rango.

---

## CP-03: Agregar un producto con cantidad válida

| Campo | Detalle |
|---|---|
| **ID** | CP-03 |
| **Criterios** | CA2, CA3, CA4 |
| **Tipo** | Positivo |
| **Precondiciones** | Precondición común. El carrito está vacío y el ícono muestra 0 o ningún número. |
| **Datos de prueba** | Producto "Combination Pliers", cantidad 3 |

**Pasos**
1. Abrir la página del producto "Combination Pliers".
2. Cambiar la cantidad a 3.
3. Pulsar "Agregar al carrito".

**Resultado esperado**
- Aparece un mensaje que confirma que el producto se agregó al carrito (CA3).
- El ícono del carrito muestra **3** sin recargar la página (CA4).
- En el carrito aparece "Combination Pliers" con cantidad 3 (CA2).

---

## CP-04: Intentar agregar con cantidad inválida (0, negativa o texto)

| Campo | Detalle |
|---|---|
| **ID** | CP-04 |
| **Criterios** | CA2, CA7 |
| **Tipo** | Negativo (partición inválida) |
| **Precondiciones** | Precondición común. |
| **Datos de prueba** | Cantidades `0`, `-1`, `abc` y `2.5`, una por ejecución |

**Pasos**
1. Abrir la página de un producto.
2. Escribir la cantidad de prueba en el campo.
3. Pulsar "Agregar al carrito".

**Resultado esperado**
- El sistema no agrega el producto, o corrige la cantidad a 1, y muestra un mensaje claro.
- El ícono del carrito no cambia.
- No se agrega ninguna línea con cantidad 0 o negativa.

---

## CP-05: Cantidad en el límite y por encima del límite

| Campo | Detalle |
|---|---|
| **ID** | CP-05 |
| **Criterio** | CA7 |
| **Tipo** | Positivo y negativo (análisis de valores límite) |
| **Precondiciones** | Precondición común. |
| **Datos de prueba** | Cantidades 9, 10 y 11 (con el límite supuesto de 10) |

**Pasos**
1. Abrir la página de un producto.
2. Probar cada cantidad y pulsar "Agregar al carrito".
3. Repetir subiendo la cantidad desde el carrito y agregando el mismo producto dos veces (6 + 6).

**Resultado esperado**
- Con 9 y 10, el producto se agrega correctamente.
- Con 11, no se permite y aparece un mensaje con el límite.
- Agregar 6 + 6 no deja la línea en 12: el sistema lo impide o la ajusta a 10.

---

## CP-06: El carrito muestra el precio de cada producto y el total correcto

| Campo | Detalle |
|---|---|
| **ID** | CP-06 |
| **Criterio** | CA5 |
| **Tipo** | Positivo |
| **Precondiciones** | Precondición común. |
| **Datos de prueba** | Producto A ($14.15) × 2 y producto B ($9.99) × 1 |

**Pasos**
1. Agregar 2 unidades del producto A.
2. Agregar 1 unidad del producto B.
3. Abrir el carrito.

**Resultado esperado**
- Cada línea muestra su precio unitario y su subtotal: A = $28.30 y B = $9.99.
- El total es **$38.29**, con 2 decimales.

---

## CP-07: Cambiar la cantidad desde el carrito actualiza el total

| Campo | Detalle |
|---|---|
| **ID** | CP-07 |
| **Criterios** | Historia ("cambiar cantidades"), CA4, CA5 |
| **Tipo** | Positivo |
| **Precondiciones** | En el carrito hay 2 unidades del producto A ($14.15). |
| **Datos de prueba** | Nueva cantidad: 4 |

**Pasos**
1. Abrir el carrito.
2. Cambiar la cantidad del producto A de 2 a 4.

**Resultado esperado**
- El subtotal del producto A pasa a $56.60.
- El total se recalcula.
- El ícono del carrito muestra 4, sin recargar la página.

---

## CP-08: Eliminar un producto del carrito

| Campo | Detalle |
|---|---|
| **ID** | CP-08 |
| **Criterios** | CA6, CA4, CA5 |
| **Tipo** | Positivo |
| **Precondiciones** | El carrito tiene el producto A (× 2) y el producto B (× 1). |
| **Datos de prueba** | Eliminar el producto B y luego el A |

**Pasos**
1. Abrir el carrito.
2. Pulsar eliminar en el producto B.
3. Pulsar eliminar en el producto A.

**Resultado esperado**
- Al eliminar B, desaparece su línea, el total baja a $28.30 y el ícono muestra 2.
- Al eliminar A, el carrito queda vacío con un mensaje como "Tu carrito está vacío", el total desaparece o queda en $0.00 y el ícono vuelve a 0.

---

## Matriz de trazabilidad

| Criterio | Casos | Positivo | Negativo |
|---|---|---|---|
| CA1 Ordenar y filtrar | CP-01, CP-02 | ✓ | Límites en CP-02 |
| CA2 Elegir cantidad | CP-03, CP-04 | ✓ | ✓ |
| CA3 Confirmación | CP-03 | ✓ | |
| CA4 Ícono del carrito | CP-03, CP-07, CP-08 | ✓ | |
| CA5 Precio y total | CP-06, CP-07, CP-08 | ✓ | |
| CA6 Eliminar | CP-08 | ✓ | |
| CA7 Límite de cantidad | CP-04, CP-05 | ✓ | ✓ |

---

# Tarea 3: Reporte de errores

**Aplicación bajo prueba (bloque 2):** versión con errores, https://with-bugs.practicesoftwaretesting.com

## Charter de la sesión exploratoria (20–25 min)

> Explorar el listado y el carrito de Toolshop usando cantidades límite, filtros y cambios repetidos en el carrito, para descubrir totales mal calculados, validaciones que faltan y un ícono desactualizado.

## Qué probar (ligado a los casos de prueba)

| Zona | Qué intentar | Caso relacionado |
|---|---|---|
| Ordenar | Ordenar por precio en ambos sentidos y revisar las 3 páginas | CP-01 |
| Filtro de precio | Rango 10–50; revisar los extremos | CP-02 |
| Agregar al carrito | Mensaje de confirmación; el ícono cambia sin recargar | CP-03 |
| Cantidad | 0, -1, texto, decimales, 99999; escribir en el campo en vez de usar + y − | CP-04, CP-05 |
| Total | Comparar a mano precio × cantidad y el redondeo | CP-06, CP-07 |
| Eliminar | Eliminar productos uno a uno hasta vaciar el carrito | CP-08 |

## Verificación previa por API

Antes de la exploración por la interfaz, se consultó la API de la versión con errores:

| Consulta | Resultado | ¿Defecto? |
|---|---|---|
| `GET /products?sort=price,asc` | Página 1 ordenada de $4.92 a $13.96; 26 productos en total | No |
| `GET /products?sort=price,desc` | Página 1 ordenada de $125.23 a $46.50 | No |
| `GET /products?between=price,10,50` | Todos los productos de la página 1 están entre $11.14 y $48.41; 17 productos en total | No |

**Conclusión:** en la API, el orden y el filtro funcionan bien. Si la interfaz muestra un orden o un filtro incorrecto, el defecto está en el frontend y no en el backend.

## Reportes (se completan al explorar)

### BUG-01

| Campo | Contenido |
|---|---|
| **Título** | |
| **Severidad** | Alta / Media / Baja |
| **Ambiente** | Navegador y versión · https://with-bugs.practicesoftwaretesting.com · fecha |
| **Criterio afectado** | CA… |
| **Precondiciones** | |

**Pasos para reproducir**
1.
2.
3.

**Resultado esperado:**

**Resultado obtenido:**

**Evidencia:** ![captura BUG-01](bug-01.png)

---

### BUG-02

| Campo | Contenido |
|---|---|
| **Título** | |
| **Severidad** | Alta / Media / Baja |
| **Ambiente** | Navegador y versión · https://with-bugs.practicesoftwaretesting.com · fecha |
| **Criterio afectado** | CA… |
| **Precondiciones** | |

**Pasos para reproducir**
1.
2.
3.

**Resultado esperado:**

**Resultado obtenido:**

**Evidencia:** ![captura BUG-02](bug-02.png)

---

### BUG-03

| Campo | Contenido |
|---|---|
| **Título** | |
| **Severidad** | Alta / Media / Baja |
| **Ambiente** | Navegador y versión · https://with-bugs.practicesoftwaretesting.com · fecha |
| **Criterio afectado** | CA… |
| **Precondiciones** | |

**Pasos para reproducir**
1.
2.
3.

**Resultado esperado:**

**Resultado obtenido:**

**Evidencia:** ![captura BUG-03](bug-03.png)