# Fresnel Core – felles nett for MeshCore i Norge

Dette er et norsk fellesskapsprosjekt og ikke et offisielt MeshCore-prosjekt.

Én felles, åpen fil (`noder.geojson`) med **faste** MeshCore-noder: repeatere og romservere.
Companions flytter seg og tas ikke med.

Fila leses direkte av [Fresnel Core](https://www.meshcore.no) (laget «Felles nett»). Appen lagrer siste kopi på enheten,
så laget virker også der det ikke er dekning.

## Slik melder du inn en node
- **Fra Fresnel Core:** legg noden inn som kjent sted med rollen *MeshCore-repeater* eller
  *MeshCore-romserver*, og trykk **«Del i felles nett…»**. Skjemaet åpnes ferdig utfylt i nettleseren.
- **Direkte:** [Ny node](../../issues/new?template=ny-node.yml) (krever en gratis GitHub-konto).

En vedlikeholder ser over innsendingen. Når hen setter etiketten `godkjent`, lages en
pull request automatisk, og etter fletting er noden med for alle.

Endringer og nedlagte noder: [Endre eller fjerne node](../../issues/new?template=endre-node.yml).

## Format
GeoJSON-punkter med egenskapene `id`, `name`, `role` (`repeater` | `room`), `mastH` (m),
`gain` (dBi), `site` (`privat` | `offentlig` | `radioamator`), `power`, `preset`, `owner` (valgfritt), `note`, `updated`.

## Personvern
Del bare det du vil skal være offentlig. Ikke legg inn e-post eller telefonnummer –
sjekken (`scripts/sjekk.js`) stopper det.

## Lisens
Dataene deles under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.no).
