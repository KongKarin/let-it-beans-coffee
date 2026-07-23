"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cartStore";
import { useRouter, usePathname } from "@/i18n/routing";

export default function AuthSync() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const setIsGuest = useCartStore((s) => s.setIsGuest);
  const isGuest = useCartStore((s) => s.isGuest);
  const syncCartWithDb = useCartStore((s) => s.syncCartWithDb);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const hasSynced = useRef(false);

  // Global Intercept: Force pending_deletion users onto /restore-account
  useEffect(() => {
    if (status === "authenticated" && session?.user?.status === "pending_deletion") {
      if (!pathname.includes("restore-account")) {
        router.replace("/restore-account");
      }
    }
  }, [status, session, pathname, router]);

  useEffect(() => {
    if (status === "loading") return;

    if (status === "authenticated") {
      setIsGuest(false);
      
      // If we are transitioning to authenticated and haven't synced yet in this mount
      if (!hasSynced.current) {
        hasSynced.current = true;
        // If they had items in guest mode, sync them
        syncCartWithDb().catch(console.error);
      }
    } else if (status === "unauthenticated") {
      setIsGuest(true);
      hasSynced.current = false;
    }
  }, [status, setIsGuest, syncCartWithDb]);

  // Initial fetch for authenticated users who refresh the page
  // We only want to fetchCart if there are no local items to sync, 
  // but syncCartWithDb handles that check internally.
  
  return null;
}
