## Pregunta 1: Tipos de prueba

El equipo de desarrollo cambió la forma en que la tienda calcula el total del carrito. El
cambio sale a producción mañana.

1. ¿Qué tipos de prueba ejecutarías antes de la salida a producción?
2. ¿En qué orden los ejecutarías?
3. Justifica cada decisión. Se califica la justificación, no la lista.

**¿Qué tipos de prueba ejecutarías antes de la salida a producción?**

Siguiendo el esquema de la pirámide de pruebas comenzamos con el riesgo que implica y vamos de lo más específico a lo más general, comenzamos con pruebas rápidas.

Comenzamos probando la funcionalidad para realizar el calculo del carrito

### Pruebas Funcionales

Lo primero es exigir pruebas unitarias al desarrollador, comprobando funcionalidades como calcularTotal u otras funcionalidades agregadas a este despliegue.  

Verificamos que el calculo del total sea correcto en diferentes escenarios:

- Con descuentos
- Con cupones
- validando envió gratis a partir de cierta cantidad o valor
- precios con decimales o redondos

Lo importante es validar que la funcionalidad, en este caso cómo calcula el total del carrito sea correcto, si validamos que el calculo esta mal hecho, no deberíamos poder avanzar a calcular algo más complejo.

### Pruebas de API

Realizamos pruebas sobre la API debido a que debemos validar que la respuesta entregada por los endpoints sea correcta, o sea que al entregar el resultado del endpoint este no tengo el cuerpo vacío, el tiempo de respuesta sea aceptable y que el resultado exista, sea numérico y tengo valor correcto.

Aquí lo importante es validar el contenido que nos entrega la API desde el backend debido a que la API perfectamente puede darnos el visto bueno pero no entregar ningún dato y esto puede a la larga si no se valida correctamente darnos errores raros y perder tiempo buscando el error en backend cuando no es así.

### Pruebas de Integración

Para esta parte debemos verificar que los componentes estén comunicados correctamente entre si, validar que el total sea calculado usando los precios de la DB, aplicando el modulo de descuento y además que en la pasarela de pagos el valor sea el mismo para el cliente. Esto debido a que en la pasarela puede validar un precio y mostrar otro al cliente, es importante que haya buena comunicación entre componentes y mas se modifica uno para el despliegue a producción.

### Pruebas de regresión

Una vez aplicado las modificaciones a los componentes es necesario realizar pruebas de regresión para validar que las nuevas funcionalidades no estén rompiendo algo que ya funcionaba anteriormente 

### Pruebas E2E

Para esta prueba vamos a verificar el flujo normal que tendría el usuario por la aplicación, ya una vez validado la integración y funcionalidad, probamos el flujo. 

Probamos un ejemplo de un flujo como: Agregar producto → Aplicar un cupón → Pasarela de pagos → validamos el precio total → Pago

Al ser pruebas bastante frágiles y pesadas es importante realizarlas en este punto, ya teniendo la verificación de las anteriores pruebas. 

### Pruebas exploratorias

Aquí realizamos pruebas ya con escenarios particulares, qué pasaría si recargamos la página en medio del pago, si abrimos el pago en diferentes pestañas, si se cae el internet y vuelve y casos así.

Esto con el fin de encontrar algún funcionamiento extraño en la aplicación, reportaríamos algún tipo de bug raro o funcionamiento cuando hay casos de este tipo.

### Pruebas de aceptación

Aquí lo que vamos a validar son los criterios del negocio y si son aceptados por el cliente, no verificamos si el código esta bien sino sí “resuelve lo que el negocio solicita”. Si el equipo de desarrollo comprendió el cambio solicitado por el cliente, pasaríamos a la siguiente prueba.

### Prueba de humo

Una vez realizado el despliegue validamos rápidamente que las funcionalidades mas importantes están correctas, que todo este en orden y funcionando y en caso de haber algun problema, realizar un rollback para no afectar de forma critica a los usuarios. Todo deberia estar bien pero se realiza un test rápido.

### Orden de los tests

Funcionalidad → API → integración → regresión → E2E → Exploratorias → aceptación → humo (después del despliegue) 

## Pregunta 2: Lectura de código con fixtures

### Escribe en orden las letras que se imprimen al ejecutar solo el test "ver catálogo”

Según el flujo la respuesta es:  C → E →D

Esto es debido a que “await use();” Esta partiendo la ejecución del logger que es automático por  { auto: true }]. resumiendo, llamo al test 

test('ver catálogo', async ({ page }) => {
console.log('E: test catálogo');
await page.goto('/catalogo');
});

Le pido a playwright que ejecute el test → antes de iniciar cualquier test el Logger se activa y me escribe C, pausa ejecución con el “await use”, continua el test → inicia test catálogo e imprime “E” → continuo con el logger e imprime “D”.

### ¿Se imprime la letra A en el test "ver catálogo"? Explica por qué.

La letra A nunca se imprime en “ver catalogo” porque simplemente no estamos llamando al test que usa la A que es “iniciar sesión” 

### Ningún test pide el fixture logger . ¿Se ejecuta de todas formas? ¿Por qué?

Esto es debido a que se le dio la instrucción de correr de forma “Automática” el trigger o disparador siempre va, independientemente de lo que hagamos a menos que deshabilitemos el “auto: true”

### Los tests se ejecutan en paralelo con 4 workers, y otros tests del proyecto cambian la contraseña del usuario. ¿Qué problema aparece con este fixture user ? Marca en el código la línea responsable y propone cómo corregirlo.

Lo que estaría pasando es que al tener credenciales fijas o (hardcodeadas), todos los tests comparten la misma cuenta. En paralelo si un test cambia la contraseña, los demas tests al usar las misma credenciales dejaran de funcionar, no porque el test este malo sino porque se´ria imposible logear con esa cuenta. 

 ¿Cómo corregirlo? Creamos usuarios por cada test, asi no se están pisando  y después borramos ese usuario. 

```jsx
“await use({ email: 'qa@tienda.com', password: 'Clave123*' });”
```

lo que esta encerrado en use ( <aqui>) es el objeto con las credenciales

```jsx
luego, “test('iniciar sesión', async ({ page, user }) => {” 
```

en **{ page, user }** el user que se encuentra en el argumento invoca el objeto creado anteriormente, que contiene las credenciales.

Ahora para corregirlo solo debemos modificar el cómo se crea el usuario:

```jsx
user: async ({ request }, use, testInfo) => {
  // correo único: número de worker + hora exacta
  const email = `qa+w${testInfo.workerIndex}-${Date.now()}@tienda.com`;
  const password = process.env.QA_PASSWORD!;

  // ANTES de use(): crear el usuario de verdad (por API, que es rápido)
  const res = await request.post('/api/users', { data: { email, password } });
  const { id } = await res.json();

  await use({ email, password });   // el test usa SU propio usuario

  // DESPUÉS de use(): borrarlo
  await request.delete(`/api/users/${id}`);
},
```

Simplemente creamos el usuario único, lo usamos y luego lo borramos

De esta forma es posible realizar pruebas con varios workers sin que se psien entre si ya que no hay problema con las credenciales.