import { useEffect } from "react";

export default function useScrollLock(isOpen, modalRef) {
    useEffect(() => {
        if (!isOpen) return;

        const body = document.body;
        const html = document.documentElement;
        const scrollY = window.scrollY;

        // Tailwind classes to hide scrollbars across all browsers
    const scrollbarClasses = [
        'overflow-hidden',                // Stops the actual scrolling
        '[&::-webkit-scrollbar]:hidden', // Hides bar in Chrome, Safari, Edge
        '[scrollbar-width:none]',        // Hides bar in Firefox
        '[-ms-overflow-style:none]'      // Hides bar in IE
    ];

        // If it's a Modal, we use the "Fixed" method (Total Lock)
        // If it's the Tour (no ref), we use a "Soft Lock"
        const isTour = !modalRef || !modalRef.current;

        html.classList.add(...scrollbarClasses);

        if (!isTour) {
            body.style.position = "fixed";
            body.style.top = `-${scrollY}px`;
            body.style.width = "100%";
        }
        
        body.style.overflow = "hidden";
        html.style.overflow = "hidden";

        const preventTouch = (e) => {
            // Allow scroll inside the specific modal ref
            if (modalRef?.current && modalRef.current.contains(e.target)) {
                return; 
            }
            // If it's the tour, we allow touch ONLY if it's on the tooltip
            if (isTour && e.target.closest('.pointer-events-auto')) {
                return;
            }
            e.preventDefault();
        };

        const preventWheel = (e) => {
            if (modalRef?.current && modalRef.current.contains(e.target)) return;
            // Prevent mouse wheel unless over a scrollable area in the tour
            e.preventDefault();
        };

        document.addEventListener("touchmove", preventTouch, { passive: false });
        document.addEventListener("wheel", preventWheel, { passive: false });

        return () => {
            body.style.position = "";
            body.style.top = "";
            body.style.width = "";
            body.style.overflow = "";
            html.style.overflow = "";
            html.classList.remove(...scrollbarClasses);

            document.removeEventListener("touchmove", preventTouch);
            document.removeEventListener("wheel", preventWheel);
            
            if (!isTour) {
                window.scrollTo(0, scrollY);
            }
        };
    }, [isOpen, modalRef]); // Ref changes will now trigger the re-lock
}