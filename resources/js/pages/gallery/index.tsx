import { usePage } from '@inertiajs/react';
import { GALLERY_CATEGORIES, ALL_GALLERY_MEDIA } from '@/constants';
import { useInstitution } from '@/hooks/use-institution';
import type { GalleryCategory, GalleryMedia } from '@/constants';
import type { GalleryPageProps, GalleryWithImages, GalleryImagePayload } from '@/types/website';
import PublicLayout from '@/layouts/public/public-layout';
import { PublicPageHero } from '@/components/landing/public-page-hero';
import { GallerySection } from '@/components/landing/gallery/gallery-section';
import Each from '@/components/Each';

function mapGalleryToCategoryAndMedia(gallery: GalleryWithImages): { category: GalleryCategory; media: GalleryMedia[] } {
    const category: GalleryCategory = {
        id: String(gallery.id),
        name: gallery.title ?? 'Gallery',
        description: gallery.description ?? '',
        icon: '📷',
        color: 'bg-primary/10 text-primary',
    };
    const media: GalleryMedia[] = (gallery.images ?? []).map((img: GalleryImagePayload) => ({
        id: String(img.id),
        type: (img.media_type === 'video' ? 'video' : 'image') as 'image' | 'video',
        src: img.image_url ?? '',
        alt: img.caption ?? '',
        title: img.caption ?? '',
        description: undefined,
        category: category.id,
    }));
    return { category, media };
}

export default function Gallery() {
    const { props } = usePage();
    const { name, location, affiliation } = useInstitution();
    const pageProps = props as unknown as GalleryPageProps;
    const galleries = pageProps.galleries ?? [];
    const sections = galleries.length > 0
        ? galleries.map(mapGalleryToCategoryAndMedia)
        : GALLERY_CATEGORIES.map((category) => ({
            category,
            media: ALL_GALLERY_MEDIA[category.id as keyof typeof ALL_GALLERY_MEDIA] ?? [],
        }));

    return (
        <PublicLayout
            title={`Gallery | ${name}`}
            description={`Photo and video gallery of ${name} – campus, events, and student life. ${location}. ${affiliation}.`}
        >
            <PublicPageHero
                badge="Campus Life in Frames"
                title="Our"
                highlight="Gallery"
                description="Explore a collection of photos and videos showcasing our academic excellence, vibrant campus life, and state-of-the-art facilities."
                breadcrumb="Gallery"
                backgroundImage="https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=2070&auto=format&fit=crop"
            />

            {/* Gallery Sections */}
            <div className="mx-auto max-w-[1440px] px-4 md:px-8 py-12 md:py-16 space-y-20">
                <Each
                    of={sections}
                    keyExtractor={(section) => String(section.category.id)}
                    render={({ category, media }) => (
                        <GallerySection
                            key={category.id}
                            category={category}
                            media={media}
                        />
                    )}
                />
            </div>
        </PublicLayout>
    );
}
