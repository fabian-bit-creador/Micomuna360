# Automatización y puesta al día

Qué se revisa solo, qué se renueva con un comando y qué necesita que alguien lea.
Evaluado el 2 de enero de 2027 con cuatro comunas y 219 fuentes vigentes.

**La regla**: la automatización avisa o prepara el cambio; nada se publica sin que
alguien lo lea. La fecha de verificación de una fuente la pone quien abrió la
página, no un enlace que responde.

## El informe de las fuentes

```bash
node scripts/salud-fuentes.mjs             # qué venció o vence en 30 días
node scripts/salud-fuentes.mjs --en-linea  # además abre cada página (un minuto)
```

| Qué dice | Cómo lo sabe | Qué hacer |
|---|---|---|
| **Vencidas y por vencer** | `validUntil` de cada fuente | Leer la página y renovar la fecha |
| **Páginas que cambiaron** | La fecha de modificación que declaran la página o WordPress, contra `verifiedAt` | Releer esas primero |
| **Teléfonos que ya no aparecen** | Busca cada número publicado en las páginas de su comuna, incluidas las planillas | Confirmar el número nuevo |
| **Enlaces que ya no existen** | Responden 404 o 410 | Cambiar el enlace o quitar el dato |
| **Sin comprobar** | Rechazan la conexión, tienen mal el certificado o no responden | Abrirlos en un navegador, desde Chile |

Si el enlace de una fuente es una portada y el teléfono está en una página
interior, esa página se anota en `scripts/paginas-interiores.json`.

El mismo informe, más la revisión de las 54 bases nacionales (`descargar.py
--revisar`), está listo para correr solo cada lunes a las 9:00
(`.github/workflows/fuentes.yml`). Parte cuando este archivo llega a la rama de
producción. El resultado queda en GitHub: pestaña **Actions** → **Salud de las
fuentes** → última corrida. No tiene costo, porque el repositorio es público;
GitHub lo pausa si pasan 60 días sin cambios en el proyecto y se reactiva ahí
mismo.

**En su primera corrida** encontró que el CESFAM Santo Tomás de La Pintana había
cambiado de número y que cuatro páginas cambiaron después de la última revisión (se
releyeron: los datos publicados siguen iguales).

## Qué conviene automatizar

| Dato | Cambia | Hoy | Siguiente paso |
|---|---|---|---|
| Vencimientos, cambios, teléfonos y enlaces | Todas las semanas | Informe semanal | **1.** Una tarea semanal que lea el informe, relea lo que cambió y deje una propuesta para aprobar |
| Centros de salud, carga bip!, bencineras | Cada pocas semanas | Un comando para todas las comunas (`generar.py`) | **2.** Que esa misma tarea lo corra y proponga las diferencias |
| Paraderos y recorridos | Varias veces al año | El mismo comando | Con la tarea semanal: `--revisar` avisa cuando hay un archivo nuevo |
| Presupuesto de Puente Alto | Todos los meses | Dos PDF y `presupuesto.py`, que se detiene si una suma no calza | **3.** Con la tarea semanal, a mediados de mes |
| Agenda cultural de La Pintana | Todas las semanas | Se busca a mano en tres sitios | **4.** Búsqueda semanal con propuesta; los carteles que solo son imagen los mira una persona |
| Talleres deportivos de Puente Alto | Por temporada | Sección apagada | Cargar desde los datos abiertos del municipio cuando salga la temporada 2027 |
| Colegios: matrícula, resultados, cupos, categoría | Una vez al año, por base | Un comando; las filas nuevas se leen | Basta con el aviso de `--revisar` |
| Población por comuna | Abril de 2027 (INE) | Censo 2024 y proyección 2025 | Cambiar una fuente y volver a correr `indicadores` y `balance` |
| Beneficios del Estado | Enero, julio y cuando sale una ley | Se escriben una vez para todas las comunas | El informe dice qué fichas cambiaron; los montos los lee una persona |
| Trámites, oficinas y beneficios municipales | De vez en cuando | Lectura cada tres meses | El informe dice cuáles leer primero |
| Plazas, locales y oficinas de OpenStreetMap | De a poco | Captura y tabla de revisión | Cada seis meses; las filas nuevas se leen |

## Qué no conviene

- **Publicar sin lectura.** Las páginas municipales se contradicen: en El Bosque
  hay dos horarios para un mismo CESFAM. Un programa copiaría el equivocado.
- **Renovar fechas porque el enlace responde.** El número del CESFAM Santo Tomás
  cambió en una página que seguía funcionando.
- **Copiar precios de bencina y farmacias de turno.** Cambian a diario; se enlaza a
  la fuente.
- **Recolectar Instagram.** No entrega el texto de los carteles ni de las
  historias.
- **Bajar la ficha de cada bencinera.** Trae el nombre, el RUT y el correo de sus
  representantes.

## Cuánto trabajo ahorra

- Sumar una comuna: lo nacional (16 generadores) sale en unos tres minutos de
  máquina, más otros tres la primera vez, para bajar las bases. Queda leer unas
  150 filas y escribir lo municipal.
- Renovar una base nacional: se hace una vez y vale para todas las comunas.
- Revisar fuentes: de releer 219 cada tres meses a leer las que cambiaron o vencen.
  Solo una de cada tres dice cuándo cambió; el resto se sigue leyendo al vencer.
