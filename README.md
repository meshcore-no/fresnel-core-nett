# Fresnel Core – felles nett for MeshCore i Norge

Dette er et norsk fellesskapsprosjekt og ikke et offisielt MeshCore-prosjekt.

Én felles, åpen fil (`noder.geojson`) med **faste plasser**: MeshCore-repeatere og romservere, men også
radioamatørplasser (DMR, FM, APRS …) og andre steder med strøm og mast der MeshCore kan settes opp.
Hver plass merkes som privat, offentlig eller radioamatør, så man vet litt om historikken.
Companions flytter seg og tas ikke med.

Fila leses direkte av [Fresnel Core](https://www.meshcore.no) (laget «Felles nett»). Appen lagrer siste kopi på enheten,
så laget virker også der det ikke er dekning.

## Slik melder du inn en plass
- **Fra Fresnel Core:** legg plassen inn som kjent sted (MeshCore, DMR, FM, APRS eller «Strøm og mast»),
  velg type plass, og trykk **«Del i felles nett…»**. Skjemaet åpnes ferdig utfylt i nettleseren.
- **Direkte:** [Ny plass eller node](../../issues/new?template=ny-node.yml) (krever en gratis GitHub-konto).

En vedlikeholder ser over innsendingen. Når hen setter etiketten `godkjent`, lages en
pull request automatisk, og etter fletting er plassen med for alle.

Endringer, ny MeshCore på en plass og nedlagte plasser: [Endre eller fjerne plass](../../issues/new?template=endre-node.yml).

## Format
GeoJSON-punkter med egenskapene:

| Felt | Verdi |
|---|---|
| `id`, `name` | ID og navn |
| `site` | `privat` · `offentlig` · `radioamator` |
| `meshcore` | `drift` · `planlagt` · `nei` |
| `role` | `repeater` · `room` · `null` (når MeshCore ikke er i drift) |
| `equipment` | liste med `dmr`, `analog`, `aprs`, `meshtastic`, `annet` |
| `power` | fast strøm (`true`/`false`) |
| `mastH`, `gain` | antennehøyde (m) og gain (dBi) |
| `preset`, `owner`, `note`, `updated` | radiooppsett, ansvarlig (valgfritt), merknad, dato |

## Personvern
Del bare det du vil skal være offentlig. Ikke legg inn e-post eller telefonnummer –
sjekken (`scripts/sjekk.js`) stopper det.

## Lisens
Dataene deles under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.no).
