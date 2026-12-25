import {isWithinFutoMapArea} from "../data/campusBoundary.js";

export const HOME_PLACE_ID="private-account-home";
export function validHomePoint(point){
  return !!point&&typeof point.latitude==="number"&&typeof point.longitude==="number"&&
    isWithinFutoMapArea([point.longitude,point.latitude]);
}
export function normalizeHomePoint(point){
  if(!validHomePoint(point))return null;
  return {latitude:Number(point.latitude.toFixed(6)),longitude:Number(point.longitude.toFixed(6))};
}
export function homeCoordinates(point){
  return validHomePoint(point)?[point.longitude,point.latitude]:null;
}
export function privateHomePlace(point){
  const coordinates=homeCoordinates(point);
  return coordinates?{id:HOME_PLACE_ID,name:"Home",kind:"Private saved location",coordinates}:null;
}
