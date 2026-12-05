export declare const EAH_PRODUCTION_PROJECT_REF: string
export declare const EAH_PRELAUNCH_TARGET_MODE: string
export declare const EAH_PRELAUNCH_CONFIRMATION: string
export declare const EAH_PRELAUNCH_BACKUP_MAX_AGE_MS: number

export declare function assertQaProjectTarget(options: {
  supabaseUrl: string
  allowedProjectRef: string
  appSupabaseUrl?: string
  targetMode?: string
  prelaunchConfirmation?: string
  backupManifestPath?: string
  productionProjectRef?: string
}): string

export declare function getSupabaseProjectRef(rawUrl: string): string
export declare function buildFixtureSlug(batchCode: string, suffix: string): string

export declare function classifyOrderCounterCleanup(
  current: { year_month: string; last_seq: number } | null,
  recordKey: { year_month: string; expected_last_seq: number; previous_state: string },
): { action: 'missing' | 'retain'; reason?: 'counter_advanced_after_fixture' | 'monthly_sequence_is_monotonic' }

export declare const QA_PUBLIC_CHILD_TABLES: readonly string[]

export declare function assertQaFixturesHiddenFromPublic(options: {
  businessVisible: boolean
  parentHelperExposesQa: boolean
  discoveryExposesQa: boolean
  visibleChildTables?: string[]
  verifiedChildTables?: string[]
}): true
