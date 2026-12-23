import { useEffect, useRef, useState } from "react";

export default function useIntersection(options = {}) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current || isVisible) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.unobserve(entry.target);
                }
            },
            {
                root: null,
                rootMargin: "200px",
                threshold: 0.01,
                ...options,
            }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [isVisible, options]);
    return {
        ref,
        isVisible,
    };
}