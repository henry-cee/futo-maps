import {useEffect,useRef} from "react";
import {ChevronLeft,ChevronRight,X} from "lucide-react";

// A native modal sits above MapLibre and the sidebar without changing either
// their state. Viewer navigation shares the parent gallery index.
export default function FullscreenPhoto({photo,index,count,onPrevious,onNext,onClose}){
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
      onKeyDown={event=>{
        if(event.key==="ArrowLeft"){event.preventDefault();if(index>0)onPrevious();}
        if(event.key==="ArrowRight"){event.preventDefault();if(index<count-1)onNext();}
      }}
    >
      <img
        key={photo.src}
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
      {count>1&&<>
        <button type="button" className="fullscreen-photo-arrow fullscreen-photo-previous" aria-label="Previous photo" disabled={index<=0} onClick={onPrevious}><ChevronLeft size={28} strokeWidth={2}/></button>
        <button type="button" className="fullscreen-photo-arrow fullscreen-photo-next" aria-label="Next photo" disabled={index>=count-1} onClick={onNext}><ChevronRight size={28} strokeWidth={2}/></button>
      </>}
      <button type="button" className="fullscreen-photo-close" aria-label="Close full-screen photo" autoFocus onClick={onClose}>
        <X size={25} strokeWidth={2}/>
      </button>
    </dialog>
  );
}
