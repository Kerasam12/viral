---
name: viral-game-engine
description: Implementa el motor, estadístiques, ordre de liquidació, crisis i desempats de VIRAL!
---

## Procediment

Fes càlculs purs a src/game amb estat inicial immutable, cèntims i sortejos injectats. Una tria global i un cost de vida per equip i ronda. Dues notes de caps diferents per peça, mitjana exacta. Una nota absent deixa pendent la resolució. Separa els canvis per carta, qualitat, grup i crisi. Prova límits 0/100, saldo zero, efectes simultanis i doble resolució. Les missions decideixen el resultat abans de les estadístiques.

## Referències del projecte

Consulta només els capítols afectats. Les ordres parteixen de l’arrel del projecte.

- [Capítol 04](../../../docs/disseny/04-puntuacio.md)
- [Capítol 15](../../../docs/disseny/15-formules.md)
- [Capítol 16](../../../docs/disseny/16-crisis.md)
- [Capítol 25](../../../docs/disseny/25-efectes-collectius.md)
- [Capítol 36](../../../docs/disseny/36-avaluacio-publicacions.md)
- [Capítol 38](../../../docs/disseny/38-calcul-viralitat.md)
- [Capítol 41](../../../docs/disseny/41-obtencio-objectes.md)
