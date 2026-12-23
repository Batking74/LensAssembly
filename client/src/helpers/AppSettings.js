// ============================================================================
// 1. CONFIGURATION & CONSTANTS (Easy to edit later)
// ============================================================================

import { Wrench } from "lucide-react";

export const APP_NAME = 'LensAssembly';

// Dynamic Domain for dev and production environments
export let cmsDomainURL = location.hostname === 'localhost' ? 'http://127.0.0.1:8787' : 'https://central-nexus-vault-backend.nazirknuckles.workers.dev';

export let domainUrl = location.hostname === 'localhost' ? 'http://127.0.0.1:8788' : 'https://central-nexus-vault-backend.nazirknuckles.workers.dev';

export const devToken = ''

export const HERO_DESCRIPTION = 'Precision furniture assembly for your home, gym, backyard, and more. Browse my work below and book with me on TaskRabbit.'

// Easily change how many categories a user can filter by at the same time
export const MAX_CATEGORY_FILTERS = 2;

// Easily change how many category tags show on a project card before showing "..."
export const MAX_CARD_CATEGORIES = 3;

export const ABOUT_ME = {
    title: 'Practical Skills. With a Technical Edge.',
    description: `I bring a detail-oriented approach to every client task, backed by a background in IT & Software Development. My goal is to save you time and effort through my practical skills. Check out my portfolio below to learn more about my technical background and work ethic.`,
    video: '/media/Meet-Nazir-LensAssembly_optimized.mp4',
    thumbnail: '/media/Nazir-LensAssembly.jpeg',
    serviceArea: {
        map: '/media/Baltimore Service Area Map.webp',
        area: 'Baltimore, MD'
    }
}

// Placeholder links & contact info
export const LINKS = {
    portfolio: 'https://nazirsportfolio.com',
    taskrabbit: 'https://www.taskrabbit.com/profile/nazir-k?invitation_source=url',
    email: 'contact@lensassembly.com',
    instagram: 'https://www.instagram.com/nazirknuckles74',
};

export const SERVICES = [
    {
        title: 'Furniture Assembly',
        icon: Wrench,
    },
    // {
    //     title: 'Furniture Repair',
    //     icon: Hammer,
    // },
    // {
    //     title: 'TV Mounting',
    //     icon: Tv,
    // },
    // {
    //     title: 'Help Moving',
    //     icon: Truck,
    // },
];

// Easily add or edit Before & After projects here
export const BEFORE_AFTER_ITEMS = [
    {
        id: 'ba-1',
        service: 'Furniture Assembly',
        title: 'Executive L-Shaped Desk Setup',
        subtitle: 'From boxed-up parts to a leveled, cable-managed workspace.',
        beforeUrl:
            'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1400&q=80',
        afterUrl:
            'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=1400&q=80',
    },
    {
        id: 'ba-2',
        service: 'Furniture Assembly',
        title: 'Home Gym Equipment Build',
        subtitle: 'Commercial-grade assembly, bolt torquing, and smooth alignment.',
        beforeUrl:
            'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=80',
        afterUrl:
            'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1400&q=80',
    },
    {
        id: 'ba-3',
        service: 'TV Mounting',
        title: 'Living Room TV & Media Wall',
        subtitle: 'Precision stud mounting with clean, concealed wiring.',
        beforeUrl:
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80',
        afterUrl:
            'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1400&q=80',
    },
];