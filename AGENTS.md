# Cómo está organizado este repositorio

| Carpeta | Qué es |
|---|---|
| `ohm-sweet-ohm/` | El juego Ohm Sweet Ohm. Lee su `AGENTS.md` antes de tocarlo |
| `wattville/` | El juego Wattville. Lee su `AGENTS.md` antes de tocarlo |
| `portada/` | La página que deja elegir juego (`web/`) y el guion que junta la web (`montar.sh`) |

- Los juegos son **proyectos separados**: cada uno con su `package.json`, sus dependencias, sus pruebas y su documentación. No compartas código entre ellos ni pongas dependencias en la raíz. Trabaja siempre desde la carpeta del juego.
- Las claves de guardado (`luzcasa3d_v1`, `cul-de-watt-1`) no se cambian: los dos juegos viven en el mismo dominio y hay partidas guardadas.
- Cada push a `main` prueba y compila los dos por separado y publica `/`, `/ohm-sweet-ohm/` y `/wattville/`. Si uno falla, no se publica nada.
- Para verla en local: `npm ci && npm run build` en cada juego y después `./portada/montar.sh`, que la deja en `_site/`.
