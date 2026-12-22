import { ZoomIn } from 'lucide-react';
import type { GalleryPreviewPayload } from '@/types/website';
import { htmlToPlainText } from '@/lib/utils';
import R2Api from '@/lib/api/r2Api';
import { ViewAllButton } from './view-all-button';
import { Link } from '@inertiajs/react';

const GALLERY_URL = '/gallery';

const DEFAULT_GALLERY_IMAGES = [
    { src: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=1200&auto=format&fit=crop', alt: 'Main Academic Block & Campus', category: 'Campus' },
    { src: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1200&auto=format&fit=crop', alt: 'Central Library & Reading Room', category: 'Library' },
    { src: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?q=80&w=1200&auto=format&fit=crop', alt: 'Annual Function & Cultural Day', category: 'Events' },
    { src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1200&auto=format&fit=crop', alt: 'Computer & Smart Learning Lab', category: 'Labs' },
    { src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop', alt: 'Sports Ground & Assembly Area', category: 'Sports' },
    { src: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1200&auto=format&fit=crop', alt: 'Interactive Classroom Session', category: 'Academics' },
];

interface GalleryPreviewProps {
    galleryPreview?: GalleryPreviewPayload | null;
}

export function GalleryPreview({ galleryPreview = null }: GalleryPreviewProps) {
    const cmsImages =
        galleryPreview && galleryPreview.images && galleryPreview.images.length > 0
            ? galleryPreview.images
                  .filter((img) => Boolean(img.image_url))
                  .map((img) => ({
                      src: R2Api.imageSrc(img.image_url ?? ''),
                      alt: htmlToPlainText(img.caption ?? img.gallery_title ?? galleryPreview.title ?? 'Campus Photo'),
                      category: htmlToPlainText(img.gallery_title ?? galleryPreview.title ?? 'Gallery'),
                  }))
            : [];

    // Show uploaded CMS gallery images when present (no static stock padding); otherwise show curated defaults
    const images = cmsImages.length > 0 ? cmsImages.slice(0, 6) : DEFAULT_GALLERY_IMAGES;

    return (
        <section className="py-6 sm:py-10">
            <div className="bg-card rounded-xl border border-slate-200 dark:border-border p-5 sm:p-7 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
                    <div>
                        <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-widest block mb-1">
                            Campus Life &amp; Memories
                        </span>
                        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            Photo Gallery
                        </h2>
                    </div>
                    <ViewAllButton
                        label="View Full Gallery"
                        href={GALLERY_URL}
                        variant="glass"
                        className="bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-md"
                    />
                </div>

                {/* 6-Photo Clean Responsive Gallery Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {images.map((image, idx) => (
                        <Link
                            key={idx}
                            href={GALLERY_URL}
                            className="group relative rounded-lg overflow-hidden aspect-[16/10] border border-slate-200 dark:border-border bg-slate-100 block"
                        >
                            <img
                                src={image.src}
                                alt={image.alt}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/20 to-transparent p-4 flex flex-col justify-end">
                                <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[9px] font-bold uppercase tracking-wider w-fit mb-1">
                                    {image.category}
                                </span>
                                <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight line-clamp-1">
                                    {image.alt}
                                </h3>
                            </div>
                            <div className="absolute top-3 right-3 p-2 rounded-md bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                <ZoomIn className="h-4 w-4" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
