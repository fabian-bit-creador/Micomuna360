# Carga bip! de La Pintana (2 de enero de 2027)

Dónde cargar la tarjeta bip!, según las cinco listas que Metro de Santiago
publica en datos.gob.cl (edición del 30 de diciembre de 2026). Es la misma carga
que se hizo para Puente Alto, San Ramón y El Bosque: el método está en
[`../generadores/README.md`](../generadores/README.md) y la dirección y la huella
de cada lista en `../generadores/nacionales.json`.

- `carga-bip.csv`: los 60 puntos que caen dentro del límite de la comuna. Se
  publican 58: uno está repetido y otro tiene una dirección que no calza con su
  ubicación.
- `carga-bip-direcciones.csv`: la dirección con que se publica cada uno, revisada
  fila por fila.

Los demás datos de La Pintana mantienen sus propias carpetas de respaldo.

`python3 docs/fuentes/generadores/bip.py la-pintana` rehace
`src/data/communes/la-pintana/bip-points.ts` sin diferencias. Las huellas de los
archivos están en `SHA256SUMS.txt`.
