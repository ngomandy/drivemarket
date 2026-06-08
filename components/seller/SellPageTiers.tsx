"use client";

import { useState } from "react";
import { AdvertisingTiers } from "./AdvertisingTiers";
import type { AdTier } from "@/types";

export function SellPageTiers() {
  const [selected, setSelected] = useState<AdTier>("basic");
  return <AdvertisingTiers selected={selected} onSelect={setSelected} />;
}
