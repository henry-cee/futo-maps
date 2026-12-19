export const prioritizeSelectedPlace=(places,selectedPlace)=>{
  if(!selectedPlace?.id)return places;
  const selectedMatch=places.find(place=>place.id===selectedPlace.id)||selectedPlace;
  return [selectedMatch,...places.filter(place=>place.id!==selectedPlace.id)];
};
