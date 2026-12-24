import {useEffect,useRef} from "react";
import {X} from "lucide-react";

// A native modal sits above MapLibre and the sidebar without changing either
// their state or the selected gallery index.
export default function FullscreenPhoto({photo,onClose}){
  const dialogRef=useRef(null);
  useEffect(()=>{
    const dialog=dialogRef.current;
    if(dialog&&!dialog.open)dialog.showModal();
  },[]);
  return (
    <dialog
      ref={dialogRef}
      className="fullscreen-photo"
      aria-label="Full-screen photo"
      onCancel={event=>{event.preventDefault();onClose();}}
      onClose={onClose}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        decoding="async"
        onError={event=>{
          const image=event.currentTarget;
          if(photo.originalSrc&&!image.dataset.fallback){
            image.dataset.fallback="true";
            image.src=photo.originalSrc;
          }
        }}
      />
      <button type="button" className="fullscreen-photo-close" aria-label="Close full-screen photo" autoFocus onClick={onClose}>
        <X size={25} strokeWidth={2}/>
      </button>
    </dialog>
  );
}
