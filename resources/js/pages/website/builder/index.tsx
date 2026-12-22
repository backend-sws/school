import React, { useState, useCallback, useMemo, useEffect } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    Paintbrush,
    GripVertical,
    Eye,
    EyeOff,
    Check,
    ExternalLink,
    Palette,
    LayoutDashboard,
    Lightbulb,
    Settings,
    Save,
    ArrowUp,
    ArrowDown,
    Menu,
    Plus,
    Trash2,
    RotateCcw,
    ChevronDown,
    ChevronRight,
} from "lucide-react";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { BUILDER_BREADCRUMBS } from "@/constants/page/admin/websiteBuilder";
import WebsiteBuilderApi from "@/lib/api/websiteBuilderApi";
import { WebsiteBuilderQueryKeys } from "@/lib/querykey/websiteBuilder";
import { LANDING_SECTIONS, type SectionMeta } from "@/constants/landing/sections";
import { PUBLIC_NAV } from "@/constants/landing/navigation";
import type { InstitutionType, PublicNavItem } from "@/constants/landing/types";
import { useLayoutContext } from "@/lib/layout-resolver";
import Each from "@/components/Each";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { STATIC_THEMES } from "@/constants/website/themes";
import type { SharedData } from "@/types";

// ─── Types ─────────────────────────────────────────────────────
interface ThemeData {
    id: number;
    slug: string;
    name: string;
    category: string;
    description: string | null;
    preview_colors: string[] | null;
    preview_image: string | null;
    is_active: boolean;
}

interface SectionOrderItem {
    section_id: string;
    sort_order: number;
    is_visible: boolean;
    custom_props: Record<string, any> | null;
}

// ─── Category Labels ───────────────────────────────────────────
const CATEGORY_LABELS: Record<string, { label: string; description: string }> = {
    core: { label: "Core Themes", description: "Curated palettes for different institution vibes" },
    brand: { label: "Brand Palettes", description: "Bold identity colors for brand differentiation" },
    festival: { label: "Festival & Occasions", description: "Seasonal themes for cultural celebrations" },
};

const CATEGORY_ORDER = ["core", "brand", "festival"];

// ─── Theme Swatch Component ───────────────────────────────────
function ThemeSwatch({ colors }: { colors: string[] | null }) {
    const swatches = colors ?? ["#6366f1", "#8b5cf6", "#c4b5fd"];
    return (
        <div className="h-20 relative overflow-hidden rounded-t-lg"
             style={{
                 background: `linear-gradient(135deg, ${swatches[0]} 0%, ${swatches[1] ?? swatches[0]} 50%, ${swatches[2] ?? swatches[0]} 100%)`,
             }}
        >
            {/* Mini preview elements */}
            <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-80">
                <div className="h-2.5 w-10 rounded-full bg-white/40" />
                <div className="h-2.5 w-6 rounded-full bg-white/25" />
                <div className="h-2.5 w-4 rounded-full bg-white/15" />
            </div>
        </div>
    );
}

// ─── Builder Page ──────────────────────────────────────────────
export default function WebsiteBuilderPage() {
    const queryClient = useQueryClient();
    const { institutionType } = useLayoutContext();
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
    const [pendingSections, setPendingSections] = useState<Array<SectionMeta & { sort_order: number; is_visible: boolean }> | null>(null);
    const { institution } = usePage<{ props: SharedData }>().props as unknown as SharedData;

    // Track active theme locally for optimistic UI
    const [activeSlug, setActiveSlug] = useState<string>(
        () => institution?.brand_theme ?? document.documentElement.getAttribute("data-theme") ?? "royal"
    );

    // ── Fetch Themes ──────────────────────────────────────
    const { data: themesData, isLoading: themesLoading } = useQuery({
        queryKey: WebsiteBuilderQueryKeys.themes(),
        queryFn: () => WebsiteBuilderApi.themes(),
    });

    // ── Fetch Section Order ──────────────────────────────
    const { data: sectionsData, isLoading: sectionsLoading } = useQuery({
        queryKey: WebsiteBuilderQueryKeys.sections("home"),
        queryFn: () => WebsiteBuilderApi.sections("home"),
    });

    // ── Activate Theme Mutation ──────────────────────────
    const activateThemeMutation = useMutation({
        mutationFn: (slug: string) => WebsiteBuilderApi.activateTheme(slug),
        onMutate: (slug) => {
            // Instant DOM update — apply theme immediately for real-time preview
            document.documentElement.setAttribute("data-theme", slug);
            setActiveSlug(slug);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.themes() });
            // Soft-reload Inertia shared props so ThemeRoot stays in sync
            router.reload({ only: ["institution"] });
            toast.success("Theme applied successfully!");
        },
        onError: (err: any, _slug, _ctx) => {
            // Revert DOM to previous theme on failure
            const prev = institution?.brand_theme ?? "royal";
            document.documentElement.setAttribute("data-theme", prev);
            setActiveSlug(prev);
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.themes() });
            const validationErrors = err?.response?.data?.errors;
            const apiMessage = err?.response?.data?.message;
            let toastMessage = "Failed to activate theme.";
            if (validationErrors && typeof validationErrors === "object") {
                const firstMsg = Object.values(validationErrors).flat()[0];
                if (firstMsg) toastMessage = String(firstMsg);
            } else if (apiMessage) {
                toastMessage = apiMessage;
            }
            toast.error(toastMessage);
        },
    });

    // ── Toggle Section Mutation ──────────────────────────
    const toggleMutation = useMutation({
        mutationFn: ({ sectionId, isVisible }: { sectionId: string; isVisible: boolean }) =>
            WebsiteBuilderApi.toggleSection("home", sectionId, isVisible),
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.sections("home") });
            toast.success(variables.isVisible ? "Section shown on homepage." : "Section hidden from homepage.");
        },
        onError: () => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.sections("home") });
            toast.error("Failed to update section visibility.");
        },
    });

    // ── Reorder Mutation ────────────────────────────────
    const reorderMutation = useMutation({
        mutationFn: (sections: Array<{ section_id: string; sort_order: number; is_visible: boolean }>) =>
            WebsiteBuilderApi.reorderSections("home", sections),
        onSuccess: (data) => {
            if (data?.sections) {
                queryClient.setQueryData(WebsiteBuilderQueryKeys.sections("home"), data);
            } else {
                queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.sections("home") });
            }
            toast.success("Homepage sections saved.");
        },
        onError: () => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.sections("home") });
            toast.error("Failed to save section changes.");
        },
    });

    // ── Merge DB order with hardcoded defaults ──────────
    const defaultSections = LANDING_SECTIONS[institutionType as keyof typeof LANDING_SECTIONS] ?? LANDING_SECTIONS.college;
    const dbSections: SectionOrderItem[] = sectionsData?.sections ?? [];

    const mergedSections = useMemo(() => {
        if (dbSections.length === 0) {
            return defaultSections.map((s, i) => ({
                ...s,
                sort_order: i,
                is_visible: true,
            }));
        }

        const seen = new Set<string>();
        const result: (SectionMeta & { sort_order: number; is_visible: boolean })[] = [];

        for (const dbItem of dbSections) {
            const meta = defaultSections.find((s) => s.id === dbItem.section_id);
            if (meta) {
                result.push({ ...meta, sort_order: dbItem.sort_order, is_visible: dbItem.is_visible });
                seen.add(dbItem.section_id);
            }
        }

        for (const s of defaultSections) {
            if (!seen.has(s.id)) {
                result.push({ ...s, sort_order: result.length, is_visible: true });
            }
        }

        return result.sort((a, b) => a.sort_order - b.sort_order);
    }, [dbSections, defaultSections]);

    const displaySections = pendingSections ?? mergedSections;

    // ── Group themes by category ────────────────────────
    // Use API themes if available, otherwise fall back to static definitions
    const apiThemes: ThemeData[] = themesData?.themes ?? [];
    const themes: ThemeData[] = useMemo(() => {
        if (apiThemes.length > 0) return apiThemes;
        // Fallback: build ThemeData[] from static constants
        return STATIC_THEMES.map((t, i) => ({
            id: i + 1,
            slug: t.slug,
            name: t.name,
            category: t.category,
            description: t.description,
            preview_colors: t.preview_colors,
            preview_image: null,
            is_active: t.slug === activeSlug,
        }));
    }, [apiThemes, activeSlug]);

    const groupedThemes = useMemo(() => {
        const groups: Record<string, ThemeData[]> = {};
        for (const t of themes) {
            // Use local activeSlug for is_active (optimistic UI)
            const enriched = { ...t, is_active: t.slug === activeSlug };
            const cat = enriched.category || "core";
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(enriched);
        }
        return groups;
    }, [themes, activeSlug]);

    // ── Drag & Reorder Handlers ─────────────────────────
    const persistOrder = useCallback(
        (ordered: Array<SectionMeta & { sort_order: number; is_visible: boolean }>) => {
            const payload = ordered.map((section, index) => ({
                section_id: section.id,
                sort_order: index,
                is_visible: section.is_visible,
            }));
            queryClient.setQueryData(WebsiteBuilderQueryKeys.sections("home"), {
                sections: payload.map((item) => ({ ...item, custom_props: null })),
            });
            reorderMutation.mutate(payload);
        },
        [queryClient, reorderMutation]
    );

    const handleDragStart = useCallback(
        (e: React.DragEvent, index: number, sectionId: string) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", sectionId);
            setDraggedIndex(index);
            setPendingSections([...mergedSections]);
        },
        [mergedSections]
    );

    const handleDragOver = useCallback(
        (e: React.DragEvent, index: number) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            if (draggedIndex === null || draggedIndex === index) return;

            setPendingSections((prev) => {
                const base = prev ?? mergedSections;
                const updated = [...base];
                const [dragged] = updated.splice(draggedIndex, 1);
                updated.splice(index, 0, dragged);
                return updated;
            });
            setDraggedIndex(index);
        },
        [draggedIndex, mergedSections]
    );

    const handleDragEnd = useCallback(() => {
        if (pendingSections) {
            const changed = pendingSections.some((section, index) => section.id !== mergedSections[index]?.id);
            if (changed) {
                persistOrder(pendingSections);
            }
        }
        setDraggedIndex(null);
        setPendingSections(null);
    }, [pendingSections, mergedSections, persistOrder]);

    const handleMove = useCallback(
        (index: number, direction: -1 | 1) => {
            const targetIndex = index + direction;
            if (targetIndex < 0 || targetIndex >= mergedSections.length) return;
            const updated = [...mergedSections];
            const [moved] = updated.splice(index, 1);
            updated.splice(targetIndex, 0, moved);
            persistOrder(updated);
        },
        [mergedSections, persistOrder]
    );

    // ── Toggle Handler ──────────────────────────────────
    const handleToggle = useCallback(
        (sectionId: string, currentlyVisible: boolean) => {
            const nextVisible = !currentlyVisible;
            // If DB does not yet hold all sections, persist full ordered snapshot so sort_order stays intact
            if (dbSections.length < defaultSections.length) {
                const updated = mergedSections.map((s) =>
                    s.id === sectionId ? { ...s, is_visible: nextVisible } : s
                );
                persistOrder(updated);
                return;
            }

            queryClient.setQueryData(WebsiteBuilderQueryKeys.sections("home"), (old: any) => {
                const prevList: SectionOrderItem[] = old?.sections ?? [];
                return {
                    ...old,
                    sections: prevList.map((item) =>
                        item.section_id === sectionId ? { ...item, is_visible: nextVisible } : item
                    ),
                };
            });
            toggleMutation.mutate({ sectionId, isVisible: nextVisible });
        },
        [dbSections.length, defaultSections.length, mergedSections, persistOrder, queryClient, toggleMutation]
    );

    return (
        <>
            <Head title="Website Builder" />

            <div className="flex flex-col gap-4 sm:gap-6">
                {/* ── Header ─────────────────────────────────────── */}
                <MainPageHeader
                    breadcrumbs={BUILDER_BREADCRUMBS}
                    icon={Paintbrush}
                    title="Website Builder"
                    subtitle="Customize your institution's public website theme and page layout."
                >
                    <Button variant="outline" size="sm" asChild>
                        <a href="/" target="_blank" rel="noopener noreferrer" className="gap-2">
                            <ExternalLink className="h-4 w-4" />
                            Preview Website
                        </a>
                    </Button>
                </MainPageHeader>

                <div className="space-y-8">
                    {/* ── Theme Picker ────────────────────────────────── */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <Palette className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold">Choose Theme</h2>
                        </div>
                        <p className="text-sm text-muted-foreground mb-6">
                            Select a visual palette for your public website. Themes are powered by{" "}
                            <code className="text-xs bg-muted px-1 py-0.5 rounded">brand-palettes.css</code>{" "}
                            and apply in both light & dark modes.
                        </p>

                        {themesLoading ? (
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                <Each
                                    of={[1, 2, 3, 4, 5]}
                                    keyExtractor={(i) => String(i)}
                                    render={() => (
                                        <div className="h-40 rounded-xl bg-muted animate-pulse" />
                                    )}
                                />
                            </div>
                        ) : (
                            <div className="space-y-8">
                                <Each
                                    of={CATEGORY_ORDER.filter((c) => groupedThemes[c]?.length)}
                                    keyExtractor={(c) => c}
                                    render={(category) => {
                                        const catInfo = CATEGORY_LABELS[category] ?? { label: category, description: "" };
                                        return (
                                            <div>
                                                <div className="mb-3">
                                                    <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                                                        {catInfo.label}
                                                    </h3>
                                                    <p className="text-xs text-muted-foreground mt-0.5">
                                                        {catInfo.description}
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                                                    <Each
                                                        of={groupedThemes[category]}
                                                        keyExtractor={(t) => t.slug}
                                                        render={(theme) => (
                                                            <Card
                                                                className={`relative overflow-hidden cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary/50 hover:shadow-lg ${
                                                                    theme.is_active ? "ring-2 ring-primary shadow-md" : ""
                                                                }`}
                                                                onClick={() => {
                                                                    if (!theme.is_active) {
                                                                        activateThemeMutation.mutate(theme.slug);
                                                                    }
                                                                }}
                                                            >
                                                                <ThemeSwatch colors={theme.preview_colors} />
                                                                {theme.is_active && (
                                                                    <div className="absolute top-1.5 right-1.5">
                                                                        <Badge variant="default" className="gap-1 text-[10px] px-1.5 py-0.5">
                                                                            <Check className="h-3 w-3" />
                                                                            Active
                                                                        </Badge>
                                                                    </div>
                                                                )}
                                                                <CardHeader className="p-2.5 pb-0.5">
                                                                    <CardTitle className="text-xs font-semibold">{theme.name}</CardTitle>
                                                                </CardHeader>
                                                                <CardContent className="p-2.5 pt-0">
                                                                    <CardDescription className="text-[10px] leading-relaxed line-clamp-2">
                                                                        {theme.description ?? `${theme.name} palette`}
                                                                    </CardDescription>
                                                                </CardContent>
                                                            </Card>
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    }}
                                />
                            </div>
                        )}
                    </section>

                    {/* ── Section Manager ─────────────────────────────── */}
                    <section>
                        <div className="flex items-center gap-2 mb-4">
                            <LayoutDashboard className="h-5 w-5 text-primary" />
                            <h2 className="text-lg font-semibold">Homepage Sections</h2>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                            Drag to reorder and toggle to show/hide sections on your landing page.
                        </p>

                        {sectionsLoading ? (
                            <div className="space-y-2">
                                <Each
                                    of={[1, 2, 3, 4, 5]}
                                    keyExtractor={(i) => String(i)}
                                    render={() => (
                                        <div className="h-14 rounded-lg bg-muted animate-pulse" />
                                    )}
                                />
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                <Each
                                    of={displaySections}
                                    keyExtractor={(s) => s.id}
                                    render={(section, index) => (
                                        <div
                                            key={section.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, index, section.id)}
                                            onDragOver={(e) => handleDragOver(e, index)}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                handleDragEnd();
                                            }}
                                            onDragEnd={handleDragEnd}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-lg border bg-card transition-all duration-150 ${
                                                draggedIndex === index
                                                    ? "opacity-50 scale-95 border-primary"
                                                    : "hover:bg-accent/50"
                                            } ${!section.is_visible ? "opacity-60" : ""}`}
                                        >
                                            <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab shrink-0" />

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-medium truncate">{section.label}</span>
                                                    <Badge variant="outline" className="text-xs shrink-0">
                                                        {section.layout}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <div
                                                className="flex items-center gap-1.5 shrink-0"
                                                onPointerDown={(e) => e.stopPropagation()}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 text-muted-foreground hover:text-foreground"
                                                    disabled={index === 0 || reorderMutation.isPending}
                                                    onClick={() => handleMove(index, -1)}
                                                    title="Move Up"
                                                    aria-label={`Move ${section.label} up`}
                                                >
                                                    <ArrowUp className="h-3.5 w-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-7 w-7 text-muted-foreground hover:text-foreground mr-1"
                                                    disabled={index === displaySections.length - 1 || reorderMutation.isPending}
                                                    onClick={() => handleMove(index, 1)}
                                                    title="Move Down"
                                                    aria-label={`Move ${section.label} down`}
                                                >
                                                    <ArrowDown className="h-3.5 w-3.5" />
                                                </Button>
                                                {section.is_visible ? (
                                                    <Eye className="h-4 w-4 text-green-600" />
                                                ) : (
                                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                <Switch
                                                    checked={section.is_visible}
                                                    onCheckedChange={() => handleToggle(section.id, section.is_visible)}
                                                />
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>
                        )}
                    </section>

                    {/* ── Navbar & Dropdown Menu Manager ────────────── */}
                    <NavbarMenuEditor institutionType={institutionType} />

                    {/* ── Website Config Editor ─────────────────────── */}
                    <NavConfigEditor />

                    {/* ── Tips Card ───────────────────────────────────── */}
                    <Card className="border-dashed border-primary/30 bg-primary/5">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <Lightbulb className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                                <div className="text-sm text-muted-foreground space-y-1">
                                    <p className="font-medium text-foreground">Pro Tips</p>
                                    <ul className="list-disc ml-4 space-y-0.5">
                                        <li>Themes use <strong>brand-palettes.css</strong> — both light & dark mode covered</li>
                                        <li>Keep your hero section at the top for maximum impact</li>
                                        <li>Show 5-7 sections for a clean, focused homepage</li>
                                        <li>Hidden sections keep their data — toggle back anytime</li>
                                        <li>Preview your website to see changes live</li>
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

// ─── Nav Config Editor (extracted sub-component) ───────────────
function NavConfigEditor() {
    const queryClient = useQueryClient();

    const { data: navData, isLoading: navLoading } = useQuery({
        queryKey: WebsiteBuilderQueryKeys.navConfig(),
        queryFn: () => WebsiteBuilderApi.getNavConfig(),
    });

    const [form, setForm] = useState({
        footer_description: "",
        top_bar_tag: "",
        privacy_policy_url: "",
        terms_of_service_url: "",
        sitemap_url: "",
        online_admission_open: true,
    });

    // Sync form with fetched data
    useEffect(() => {
        if (navData?.config) {
            setForm((prev) => ({
                ...prev,
                footer_description: navData.config.footer_description ?? "",
                top_bar_tag: navData.config.top_bar_tag ?? "",
                privacy_policy_url: navData.config.privacy_policy_url ?? "",
                terms_of_service_url: navData.config.terms_of_service_url ?? "",
                sitemap_url: navData.config.sitemap_url ?? "",
                online_admission_open: navData.config.online_admission_open ?? true,
            }));
        }
    }, [navData]);

    const saveMutation = useMutation({
        mutationFn: (data: Record<string, any>) => WebsiteBuilderApi.saveNavConfig(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.navConfig() });
            toast.success("Website config saved.");
        },
        onError: () => toast.error("Failed to save config."),
    });

    const handleChange = (key: string, value: string) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const handleSave = () => {
        saveMutation.mutate(form);
    };

    if (navLoading) {
        return (
            <section>
                <div className="h-8 w-48 bg-muted animate-pulse rounded mb-4" />
                <div className="space-y-3">
                    <div className="h-10 bg-muted animate-pulse rounded" />
                    <div className="h-10 bg-muted animate-pulse rounded" />
                    <div className="h-10 bg-muted animate-pulse rounded" />
                </div>
            </section>
        );
    }

    return (
        <section>
            <div className="flex items-center gap-2 mb-4">
                <Settings className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">Website Config</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
                Customize your footer description, legal page links, and top bar tag.
                Leave empty to use defaults.
            </p>

            <Card>
                <CardContent className="p-4 sm:p-6 space-y-5">
                    {/* Online Admission CTA Toggle */}
                    <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 p-3.5">
                        <div className="space-y-0.5">
                            <Label htmlFor="online_admission_open" className="text-sm font-medium">
                                Online Admissions Open
                            </Label>
                            <p className="text-xs text-muted-foreground">
                                When turned off, &ldquo;Apply for Admission&rdquo; buttons are hidden from the public header, mobile menu, and banners.
                            </p>
                        </div>
                        <Switch
                            id="online_admission_open"
                            checked={form.online_admission_open}
                            disabled={saveMutation.isPending}
                            onCheckedChange={(checked) => {
                                const updated = { ...form, online_admission_open: checked };
                                setForm(updated);
                                saveMutation.mutate({ online_admission_open: checked });
                            }}
                        />
                    </div>

                    {/* Footer Description */}
                    <div className="space-y-2">
                        <Label htmlFor="footer_description">Footer Description</Label>
                        <Textarea
                            id="footer_description"
                            value={form.footer_description}
                            onChange={(e) => handleChange("footer_description", e.target.value)}
                            placeholder="A premier institution committed to academic excellence..."
                            rows={3}
                            className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                            Shown below institution name in the footer. Leave empty for auto-generated text.
                        </p>
                    </div>

                    {/* Top Bar Tag */}
                    <div className="space-y-2">
                        <Label htmlFor="top_bar_tag">Top Bar Tag</Label>
                        <Input
                            id="top_bar_tag"
                            value={form.top_bar_tag}
                            onChange={(e) => handleChange("top_bar_tag", e.target.value)}
                            placeholder="e.g. CBSE Affiliated | Govt. of Bihar"
                        />
                        <p className="text-xs text-muted-foreground">
                            Badge shown in the top bar left corner. Leave empty for type default.
                        </p>
                    </div>

                    {/* Legal Links */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="privacy_policy_url">Privacy Policy URL</Label>
                            <Input
                                id="privacy_policy_url"
                                value={form.privacy_policy_url}
                                onChange={(e) => handleChange("privacy_policy_url", e.target.value)}
                                placeholder="/privacy or https://..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="terms_of_service_url">Terms of Service URL</Label>
                            <Input
                                id="terms_of_service_url"
                                value={form.terms_of_service_url}
                                onChange={(e) => handleChange("terms_of_service_url", e.target.value)}
                                placeholder="/terms or https://..."
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="sitemap_url">Sitemap URL</Label>
                            <Input
                                id="sitemap_url"
                                value={form.sitemap_url}
                                onChange={(e) => handleChange("sitemap_url", e.target.value)}
                                placeholder="/sitemap.xml"
                            />
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex justify-end pt-2">
                        <Button
                            onClick={handleSave}
                            disabled={saveMutation.isPending}
                            className="gap-2"
                        >
                            <Save className="h-4 w-4" />
                            {saveMutation.isPending ? "Saving..." : "Save Config"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}

// ─── Navbar & Dropdown Menu Editor ─────────────────────────────
function cloneDefaultNav(type: string): PublicNavItem[] {
    const base = PUBLIC_NAV[type as InstitutionType] ?? PUBLIC_NAV.college;
    return base.map((item) => ({
        title: item.title,
        href: item.href ?? "",
        is_visible: true,
        children: item.children
            ? item.children.map((c) => ({ title: c.title, href: c.href, is_visible: true }))
            : undefined,
    }));
}

function NavbarMenuEditor({ institutionType }: { institutionType: string }) {
    const queryClient = useQueryClient();

    const { data: navData, isLoading } = useQuery({
        queryKey: WebsiteBuilderQueryKeys.navConfig(),
        queryFn: () => WebsiteBuilderApi.getNavConfig(),
    });

    const [items, setItems] = useState<PublicNavItem[]>(() => cloneDefaultNav(institutionType));
    const [expanded, setExpanded] = useState<Record<number, boolean>>({ 2: true, 4: true });

    useEffect(() => {
        const custom: PublicNavItem[] | undefined = navData?.config?.custom_nav_items;
        if (Array.isArray(custom) && custom.length > 0) {
            setItems(
                custom.map((item) => ({
                    ...item,
                    is_visible: item.is_visible !== false,
                    children: item.children?.map((c) => ({ ...c, is_visible: c.is_visible !== false })),
                }))
            );
            // Expand dropdown items that exist
            const nextExpanded: Record<number, boolean> = {};
            custom.forEach((item, idx) => {
                if (item.children && item.children.length > 0) nextExpanded[idx] = true;
            });
            setExpanded(nextExpanded);
        } else if (navData) {
            setItems(cloneDefaultNav(institutionType));
        }
    }, [navData, institutionType]);

    const saveMutation = useMutation({
        mutationFn: (payload: PublicNavItem[] | null) =>
            WebsiteBuilderApi.saveNavConfig({ custom_nav_items: payload }),
        onSuccess: (_res, payload) => {
            queryClient.invalidateQueries({ queryKey: WebsiteBuilderQueryKeys.navConfig() });
            toast.success(payload === null ? "Navbar reset to defaults." : "Navbar menu saved.");
        },
        onError: () => toast.error("Failed to save navbar menu."),
    });

    const moveItem = (index: number, dir: -1 | 1) => {
        const target = index + dir;
        if (target < 0 || target >= items.length) return;
        const copy = [...items];
        const [moved] = copy.splice(index, 1);
        copy.splice(target, 0, moved);
        setItems(copy);
    };

    const updateItem = (index: number, patch: Partial<PublicNavItem>) => {
        setItems((prev) => prev.map((it, idx) => (idx === index ? { ...it, ...patch } : it)));
    };

    const removeItem = (index: number) => {
        setItems((prev) => prev.filter((_, idx) => idx !== index));
    };

    const addTopItem = () => {
        setItems((prev) => [...prev, { title: "New Link", href: "/", is_visible: true }]);
    };

    const addChild = (parentIndex: number) => {
        setItems((prev) =>
            prev.map((it, idx) =>
                idx === parentIndex
                    ? {
                          ...it,
                          children: [
                              ...(it.children ?? []),
                              { title: "New Sub-item", href: "/", is_visible: true },
                          ],
                      }
                    : it
            )
        );
        setExpanded((prev) => ({ ...prev, [parentIndex]: true }));
    };

    const updateChild = (
        parentIndex: number,
        childIndex: number,
        patch: { title?: string; href?: string; is_visible?: boolean }
    ) => {
        setItems((prev) =>
            prev.map((it, idx) => {
                if (idx !== parentIndex || !it.children) return it;
                return {
                    ...it,
                    children: it.children.map((c, cIdx) => (cIdx === childIndex ? { ...c, ...patch } : c)),
                };
            })
        );
    };

    const moveChild = (parentIndex: number, childIndex: number, dir: -1 | 1) => {
        setItems((prev) =>
            prev.map((it, idx) => {
                if (idx !== parentIndex || !it.children) return it;
                const target = childIndex + dir;
                if (target < 0 || target >= it.children.length) return it;
                const copy = [...it.children];
                const [moved] = copy.splice(childIndex, 1);
                copy.splice(target, 0, moved);
                return { ...it, children: copy };
            })
        );
    };

    const removeChild = (parentIndex: number, childIndex: number) => {
        setItems((prev) =>
            prev.map((it, idx) =>
                idx === parentIndex && it.children
                    ? { ...it, children: it.children.filter((_, cIdx) => cIdx !== childIndex) }
                    : it
            )
        );
    };

    if (isLoading) {
        return <div className="h-48 rounded-lg bg-muted animate-pulse" />;
    }

    return (
        <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                    <Menu className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">Navbar Menu &amp; Dropdowns</h2>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            const defaults = cloneDefaultNav(institutionType);
                            setItems(defaults);
                            saveMutation.mutate(null);
                        }}
                        disabled={saveMutation.isPending}
                        className="gap-1.5"
                    >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset Defaults
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        onClick={() => saveMutation.mutate(items)}
                        disabled={saveMutation.isPending}
                        className="gap-1.5"
                    >
                        <Save className="h-3.5 w-3.5" />
                        {saveMutation.isPending ? "Saving..." : "Save Navbar"}
                    </Button>
                </div>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
                Control top navbar links and dropdown items like <strong>Classes</strong> (e.g. hide 9–10 / 11–12 if school is up to Class 8) and <strong>Facilities</strong>.
            </p>

            <Card>
                <CardContent className="p-4 sm:p-5 space-y-3">
                    {items.map((item, idx) => {
                        const hasChildren = Array.isArray(item.children);
                        const isExpanded = Boolean(expanded[idx]);
                        const isVisible = item.is_visible !== false;

                        return (
                            <div
                                key={idx}
                                className={`rounded-lg border p-3 space-y-2.5 transition-opacity ${
                                    isVisible ? "bg-card" : "bg-muted/40 opacity-65"
                                }`}
                            >
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="flex items-center gap-0.5 shrink-0">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            disabled={idx === 0}
                                            onClick={() => moveItem(idx, -1)}
                                            aria-label="Move menu item up"
                                        >
                                            <ArrowUp className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            disabled={idx === items.length - 1}
                                            onClick={() => moveItem(idx, 1)}
                                            aria-label="Move menu item down"
                                        >
                                            <ArrowDown className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>

                                    {hasChildren && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 shrink-0"
                                            onClick={() => setExpanded((p) => ({ ...p, [idx]: !p[idx] }))}
                                            aria-label="Toggle dropdown items"
                                        >
                                            {isExpanded ? (
                                                <ChevronDown className="h-4 w-4" />
                                            ) : (
                                                <ChevronRight className="h-4 w-4" />
                                            )}
                                        </Button>
                                    )}

                                    <Input
                                        value={item.title}
                                        onChange={(e) => updateItem(idx, { title: e.target.value })}
                                        placeholder="Menu label"
                                        className="h-8 flex-1 min-w-[140px] text-sm font-medium"
                                    />

                                    {!hasChildren ? (
                                        <Input
                                            value={item.href ?? ""}
                                            onChange={(e) => updateItem(idx, { href: e.target.value })}
                                            placeholder="/path"
                                            className="h-8 flex-1 min-w-[140px] text-xs font-mono"
                                        />
                                    ) : (
                                        <Badge variant="secondary" className="text-xs shrink-0">
                                            Dropdown ({item.children?.filter((c) => c.is_visible !== false).length ?? 0}/
                                            {item.children?.length ?? 0})
                                        </Badge>
                                    )}

                                    <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                                        {!hasChildren && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs px-2"
                                                onClick={() => addChild(idx)}
                                            >
                                                + Dropdown
                                            </Button>
                                        )}
                                        <Switch
                                            checked={isVisible}
                                            onCheckedChange={(checked) => updateItem(idx, { is_visible: checked })}
                                            aria-label={`Toggle ${item.title}`}
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 text-destructive hover:text-destructive"
                                            onClick={() => removeItem(idx)}
                                            aria-label={`Delete ${item.title}`}
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>

                                {hasChildren && isExpanded && (
                                    <div className="pl-4 sm:pl-8 pt-2 border-t space-y-2">
                                        {item.children?.map((child, cIdx) => {
                                            const childVisible = child.is_visible !== false;
                                            return (
                                                <div
                                                    key={cIdx}
                                                    className={`flex flex-wrap items-center gap-2 rounded-md border px-2.5 py-2 ${
                                                        childVisible ? "bg-muted/30" : "bg-muted/10 opacity-55"
                                                    }`}
                                                >
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        disabled={cIdx === 0}
                                                        onClick={() => moveChild(idx, cIdx, -1)}
                                                    >
                                                        <ArrowUp className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-6 w-6"
                                                        disabled={cIdx === (item.children?.length ?? 0) - 1}
                                                        onClick={() => moveChild(idx, cIdx, 1)}
                                                    >
                                                        <ArrowDown className="h-3 w-3" />
                                                    </Button>
                                                    <Input
                                                        value={child.title}
                                                        onChange={(e) =>
                                                            updateChild(idx, cIdx, { title: e.target.value })
                                                        }
                                                        placeholder="Sub-item title"
                                                        className="h-7 flex-1 min-w-[130px] text-xs"
                                                    />
                                                    <Input
                                                        value={child.href}
                                                        onChange={(e) =>
                                                            updateChild(idx, cIdx, { href: e.target.value })
                                                        }
                                                        placeholder="/academics#middle"
                                                        className="h-7 flex-1 min-w-[140px] text-xs font-mono"
                                                    />
                                                    <Switch
                                                        checked={childVisible}
                                                        onCheckedChange={(checked) =>
                                                            updateChild(idx, cIdx, { is_visible: checked })
                                                        }
                                                        aria-label={`Toggle ${child.title}`}
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 text-destructive hover:text-destructive"
                                                        onClick={() => removeChild(idx, cIdx)}
                                                        aria-label={`Remove ${child.title}`}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            );
                                        })}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => addChild(idx)}
                                            className="h-7 text-xs gap-1"
                                        >
                                            <Plus className="h-3 w-3" />
                                            Add Sub-item under {item.title}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={addTopItem}
                            className="gap-1.5"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Add Menu Link
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => saveMutation.mutate(items)}
                            disabled={saveMutation.isPending}
                            className="gap-1.5"
                        >
                            <Save className="h-3.5 w-3.5" />
                            {saveMutation.isPending ? "Saving..." : "Save Navbar"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </section>
    );
}
