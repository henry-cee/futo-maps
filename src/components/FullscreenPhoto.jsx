import {useEffect,useRef,useState} from "react";
import {ChevronLeft,ChevronRight,X} from "lucide-react";

// A native modal sits above MapLibre and the sidebar without changing either
// their state. Viewer navigation shares the parent gallery index.
export default function FullscreenPhoto({photo,index,count,onPrevious,onNext,onClose}){
  const dialogRef=useRef(null);
  const [enhancedSrc,setEnhancedSrc]=useState(null);
  const thumbnail=photo.thumbnailSrc||photo.src;
  const hasLarger=thumbnail!==photo.src;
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
        key={thumbnail}
        src={thumbnail}
        alt={photo.alt}
        decoding="async"
        fetchPriority="high"
        onError={event=>{
          const image=event.currentTarget;
          if(hasLarger&&!image.dataset.fallback){
            image.dataset.fallback="true";
            image.src=photo.src;
          }
        }}
      />
      {hasLarger&&<img
        key={photo.src}
        className={"fullscreen-photo-enhanced"+(enhancedSrc===photo.src?" ready":"")}
        src={photo.src}
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="low"
        onLoad={()=>setEnhancedSrc(photo.src)}
        onError={()=>setEnhancedSrc(null)}
      />}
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
