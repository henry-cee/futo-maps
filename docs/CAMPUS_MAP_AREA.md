# FUTO regional coverage and blurred pan buffer

## Clear map coverage

FUTO MAPS includes FUTO, Umuchima, Eziobodo and Ihiagwa.

- West: 6.9740° E
- South: 5.3650° N
- East: 7.0650° E
- North: 5.4200° N

The app opens around 7.0180° E, 5.3950° N at zoom 11.25 so FUTO and its nearby villages are visible together.

## Extra pannable space

The outer pan limit is approximately:
- West: 6.9390° E
- South: 5.3400° N
- East: 7.1000° E
- North: 5.4450° N

The outer buffer adds room around the clear regional window and is rendered with a 16px backdrop blur plus a soft tint. The clear map remains sharp. Route endpoints and map-picked destinations still use the clear regional window; the blurred buffer is for map movement.

These rectangles are display/navigation extents, not legal property or village boundaries.

## Community pins

| Area | Longitude | Latitude | Status |
|---|---:|---:|---|
| Umuchima Community Area | 7.0393056 | 5.3976389 | Approximate published reference |
| Eziobodo Community Area | 7.0266667 | 5.3800000 | Approximate published GPS reference |
| Ihiagwa Community Area | 7.0287963 | 5.4031481 | Approximate published reference |

Source: [IJEAB 2017 study-location table](https://media.neliti.com/media/publications/238785-quantification-of-heavy-metals-using-con-2d05c589.pdf). These are general area references, not individual hostel entrances.
