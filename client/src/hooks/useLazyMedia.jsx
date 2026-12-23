import useIntersection from "./useIntersection";
import useCachedMedia from "./useCachedMedia";

export default function useLazyMedia({ key, db, download, store = "mediaFiles", observerOptions = {} }) {
    const { ref, isVisible } = useIntersection(observerOptions);
    const media = useCachedMedia({ enabled: isVisible, key, db, download, store });
    return { ref, isVisible, ...media };
}