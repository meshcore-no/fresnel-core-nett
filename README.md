# Fresnel Core - Drømmen om ett stort nett for MeshCore i Norge

Dette er et norsk fellesskapsprosjekt og ikke et offisielt MeshCore-prosjekt.

Felles, åpen liste over **faste plasser** i Norge: MeshCore-repeatere og romservere, men også
radioamatørplasser (DMR, FM, APRS …) og andre steder med strøm og mast der MeshCore kan settes opp.
Companions flytter seg og tas ikke med.

**[Se hele lista, sortert på fylke, kommune og sted](OVERSIKT.md)**

## Filene
| Fil | Innhold |
|---|---|
| `fylker/<fylke>.geojson` | Én fil per fylke, sortert på kommune og sted. Disse er kilden. |
| `OVERSIKT.md` | Lesbar liste. Lages automatisk. |
| `noder.geojson` | Alle samlet, som [Fresnel Core](https://github.com/meshcore-no/fresnel-core) leser. Lages automatisk. |
| `meshcore-kart.json` (grenen `meshcore-kart`) | Repeatere og romservere i Norge fra [MeshCore-kartet](https://map.meshcore.io) (laget av recrof), hentet én gang i timen etter avtale med ham. Vises som laget «MeshCore-kartet» i Fresnel Core. |

## Slik melder du inn en plass
- **Fra Fresnel Core:** legg plassen inn som kjent sted (MeshCore, DMR, FM, APRS eller «Strøm og mast»),
  velg type plass, og trykk **«Del i felles nett…»**. Skjemaet åpnes ferdig utfylt i nettleseren.
- **Direkte:** [Ny plass eller node](../../issues/new?template=ny-node.yml) (krever en gratis GitHub-konto).

En vedlikeholder ser over innsendingen. Når hen setter etiketten `godkjent`, lages en
pull request automatisk, og etter fletting er plassen med for alle.

## Flyttet, tatt ned eller endret?
Trykk på plassen i Fresnel Core (fra versjon 1.0.1) og velg **Flyttet**, **Tatt ned** eller **Endre**, eller bruk skjemaene [flyttet eller tatt ned](../../issues/new?template=endre-node.yml) og [nye opplysninger](../../issues/new?template=oppdater-node.yml).
Korrigeringen gjelder når en vedlikeholder har godkjent den. Tidligere versjoner ligger i historikken, så alt kan angres.

## Format
GeoJSON-punkter med egenskapene:

| Felt | Verdi |
|---|---|
| `id`, `name` | ID og navn |
| `site` | `privat` · `offentlig` · `radioamator` |
| `meshcore` | `drift` · `planlagt` · `nei` |
| `role` | `repeater` · `room` · `null` (når MeshCore ikke er i drift) |
| `equipment` | liste med `dmr`, `analog`, `aprs`, `meshtastic`, `annet` |
| `power`, `powerType` | fast strøm (`true`/`false`), og `grid` · `solar` · `battery` |
| `access` | `klarert` · `avtales` (bruken må avtales med eieren) |
| `fylke`, `kommune`, `sted` | hentes fra Kartverket ut fra posisjonen |
| `mastH`, `gain` | antennehøyde (m) og gain (dBi) |
| `preset`, `owner`, `note`, `updated` | radiooppsett, ansvarlig (valgfritt), merknad, dato |

## Personvern
Del bare det du vil skal være offentlig. Ikke legg inn e-post eller telefonnummer –
sjekken (`scripts/sjekk.js`) stopper det.

## Lisens
Dataene deles under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.no).
