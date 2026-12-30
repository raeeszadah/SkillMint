export interface RawSignal {
  sourceType: 'resume' | 'github' | 'portfolio' | 'linkedin';
  sourceId: string;
  category: 'skill' | 'role_experience' | 'education' | 'project' | 'certification';
  name: string;
  metadata?: Record<string, unknown>;
  extractedAt: string;
}

export interface NormalizedClaim {
  category: 'skill' | 'role_experience' | 'education' | 'project' | 'certification';
  name: string;
  normalizedName: string;
  metadata: Record<string, unknown>;
  sourceSignals: RawSignal[];
}

/**
 * Normalizes raw extracted signals into canonical lower-cased skill and role names.
 */
export function normalizeSignals(rawSignals: RawSignal[]): NormalizedClaim[] {
  const claimMap = new Map<string, NormalizedClaim>();

  for (const signal of rawSignals) {
    const normalizedName = signal.name.trim().toLowerCase();
    const key = `${signal.category}:${normalizedName}`;

    if (claimMap.has(key)) {
      const existing = claimMap.get(key)!;
      existing.sourceSignals.push(signal);
    } else {
      claimMap.set(key, {
        category: signal.category,
        name: signal.name.trim(),
        normalizedName,
        metadata: signal.metadata || {},
        sourceSignals: [signal],
      });
    }
  }

  return Array.from(claimMap.values());
}
