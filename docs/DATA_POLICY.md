# FUTO MAPS data and privacy policy

## Location permission

- Browser GPS is requested only after an explicit user action. The map does not ask for location on initial load.
- One-shot GPS is used to show the current position and nearby mapped references.
- Continuous GPS updates are started only when the user explicitly taps Follow route with GPS. The user can stop updates at any time; the watcher is also cleared when the app unmounts.
- GPS readings used for the progress display are compared locally in the browser against the selected route. FUTO MAPS has no application backend to receive or store that live stream.
- If a user requests directions, the selected start and destination coordinates are sent to the public FOSSGIS OSRM routing server so it can calculate a route. FOSSGIS states that route requests are retained in server logs; do not use the app's router for sensitive travel.

## Local browser data

- Saved place IDs and a recent GPS fix are stored in local storage on the current device/browser only. A GPS fix is saved only after the user explicitly requests their location; it is used as a last-known position for up to five minutes on a later explicit location request, then replaced by newer readings.
- The saved GPS fix is not uploaded, synced to an account, or shared with other users by FUTO MAPS. Clearing site data or using another browser/device removes access to the saved fix and saved places.
- The online/offline display follows the browser's online/offline events and is not a guarantee that external map or route services are available.

## External map services

- The vector basemap is served by the configured OpenFreeMap style/tile service.
- Route requests are sent to the public FOSSGIS OSRM service using OpenStreetMap data. If that request fails, FUTO MAPS tries the public Valhalla demo service. Coordinates are disclosed to whichever provider receives the request; the Valhalla request also includes the identifying X-Client-Id value required by its public-server guidance.
- Third-party services have their own availability, logging and terms. This prototype does not control their retention policies.

## Not currently implemented

FUTO MAPS does not currently provide accounts, a FUTO MAPS backend, live location sharing, transport tracking, public user reports, hostel-owner messaging, or server-side location history. These features must not be described as available. Any future sharing/reporting backend requires explicit consent, moderation, abuse prevention, retention limits and a privacy review before launch.

## Data accuracy

Coordinate-bearing catalogue entries are not field-verified by this project. Name-only research leads have no coordinates and are not drawn on the map. Approximate community references must not be treated as specific buildings or hostel entrances. Satellite imagery and Street View-style imagery are not currently integrated.

## Contact and corrections

Until an official data contact and moderation channel are established, report source corrections through the project repository. Do not submit residents' names, phone numbers, private addresses or sensitive personal information in map issue reports.
