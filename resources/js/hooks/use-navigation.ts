import { unifiedSidebarConfig } from "@/constants/navigation";
import { SidebarNavItem, SidebarNavGroup } from "@/types/navigation";
import { useMemo } from "react";
import { usePage } from "@inertiajs/react";
import { SharedData } from "@/types";

export interface RouteMetadata {
    title: string;
    icon?: any;
    category?: string;
    href: string;
}

/**
 * Hook to retrieve metadata for the current or specified route.
 */
export function useNavigation() {
    const { auth } = usePage<SharedData>().props;

    const flatItems = useMemo(() => {
        const items: Record<string, RouteMetadata> = {};

        // Helper to process items
        const processItem = (item: SidebarNavItem, category?: string) => {
            items[item.href] = {
                title: item.title,
                icon: item.icon,
                category,
                href: item.href,
            };
        };

        // Process main items
        unifiedSidebarConfig.mainItems.forEach((item) => processItem(item));

        // Process grouped items
        unifiedSidebarConfig.groups.forEach((group: SidebarNavGroup) => {
            group.items.forEach((item: SidebarNavItem) => processItem(item, group.label));
        });

        // Process footer items
        unifiedSidebarConfig.footerItems?.forEach((item: SidebarNavItem) => processItem(item));

        return items;
    }, [auth.roles]);

    const getMetadata = (href: string): RouteMetadata | null => {
        return flatItems[href] || null;
    };

    return { getMetadata, flatItems };
}
